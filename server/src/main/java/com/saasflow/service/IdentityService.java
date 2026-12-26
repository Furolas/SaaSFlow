package com.saasflow.service;

import com.saasflow.domain.*;
import com.saasflow.dto.IdentityDtos.*;
import com.saasflow.exception.ApiFailure;
import com.saasflow.repository.*;
import com.saasflow.security.*;
import jakarta.persistence.EntityManager;
import org.springframework.data.domain.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class IdentityService {
    private final CompanyRepository companies;
    private final UserRepository users;
    private final RoleRepository roles;
    private final RolePermissionRepository grants;
    private final PermissionRepository permissions;
    private final SubscriptionRepository subscriptions;
    private final PlanRepository plans;
    private final TenantOperations operations;
    private final UserQuota quota;
    private final BCryptPasswordEncoder passwords;
    private final JwtEncoder encoder;
    private final EntityManager em;

    public IdentityService(CompanyRepository companies,
                           UserRepository users,
                           RoleRepository roles,
                           RolePermissionRepository grants,
                           PermissionRepository permissions,
                           SubscriptionRepository subscriptions,
                           PlanRepository plans,
                           TenantOperations operations,
                           UserQuota quota,
                           BCryptPasswordEncoder passwords,
                           JwtEncoder encoder,
                           EntityManager em) {
        this.companies = companies;
        this.users = users;
        this.roles = roles;
        this.grants = grants;
        this.permissions = permissions;
        this.subscriptions = subscriptions;
        this.plans = plans;
        this.operations = operations;
        this.quota = quota;
        this.passwords = passwords;
        this.encoder = encoder;
        this.em = em;
    }

    private static String name(String value) {
        if (value.strip().length() < 3) throw ApiFailure.invalid();
        return value.strip();
    }
    private static String email(String value) { return value.strip().toLowerCase(Locale.ROOT); }
    public static boolean validPassword(String value) {
        int bytes = value.getBytes(StandardCharsets.UTF_8).length;
        return bytes >= 8 && bytes <= 72;
    }
    private User newUser(Role role, String fullName, String address, String password) {
        if (!validPassword(password)) throw ApiFailure.invalid();
        User user = new User();
        user.setCompany(role.getCompany());
        user.setRole(role);
        user.setFullName(name(fullName));
        user.setEmail(email(address));
        user.setActive(true);
        user.setPasswordHash(passwords.encode(password));
        user.setCreatedAt(Instant.now());
        return users.saveAndFlush(user);
    }
    private void grant(Role role, Permission permission) {
        RolePermission link = new RolePermission();
        link.setRole(role);
        link.setPermission(permission);
        em.persist(link);
    }
    @Transactional
    public Session register(Register request) {
        Company company = new Company();
        company.setName(name(request.companyName()));
        company.setCreatedAt(Instant.now());
        companies.save(company);
        var catalog = permissions.findAll();
        var tenantRoles = new HashMap<String,Role>();
        for (String code : RolePolicy.ROLES) {
            Role role = new Role();
            role.setCompany(company);
            role.setCode(code);
            role.setName(code);
            roles.save(role);
            tenantRoles.put(code, role);
            catalog.stream().filter(p -> RolePolicy.allows(code, p.getCode())).forEach(p -> grant(role,p));
        }
        Subscription subscription = new Subscription();
        subscription.setCompany(company);
        subscription.setPlan(plans.findByCode("FREE"));
        subscription.setStartedAt(Instant.now());
        subscription.setUpdatedAt(subscription.getStartedAt());
        subscriptions.save(subscription);
        User owner = newUser(tenantRoles.get("OWNER"), request.fullName(), request.email(), request.password());
        operations.record(owner,"REGISTER","Company",company.getId());
        return session(owner);
    }
    public Session login(Login request) {
        User user = users.findByEmail(email(request.email())).orElseThrow(ApiFailure::unauthorized);
        if (!user.getActive() || !validPassword(request.password())
                || !passwords.matches(request.password(), user.getPasswordHash())) throw ApiFailure.unauthorized();
        return session(user);
    }
    private Session session(User user) {
        Instant now = Instant.now();
        var claims = JwtClaimsSet.builder().issuer("saasflow").subject(user.getId().toString())
                .issuedAt(now).expiresAt(now.plusSeconds(1800)).claim("version",user.getTokenVersion()).build();
        String token = encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();
        return new Session(token,1800,profile(user));
    }
    private Profile profile(User user) {
        return new Profile(user.getId(), user.getCompany().getId(), user.getCompany().getName(), user.getFullName(),
                user.getEmail(), user.getRole().getCode(), grants.codesForRole(user.getRole().getId()));
    }
    public Profile me(Actor actor) { return profile(operations.authorize(actor,"profile.read",false)); }
    @Transactional
    public Profile rename(Actor actor, Rename body) {
        User user = operations.authorize(actor,"profile.update",true);
        user.setFullName(name(body.fullName()));
        operations.record(user,"UPDATE_PROFILE","User",user.getId());
        return profile(user);
    }
    @Transactional
    public void logout(Actor actor) {
        User user = operations.authorize(actor,null,true);
        revoke(user);
        operations.record(user,"LOGOUT","User",user.getId());
    }
    private void revoke(User user) { user.setTokenVersion(user.getTokenVersion()+1); }
    public CompanyView company(Actor actor) {
        Company c = operations.authorize(actor,"company.read",false).getCompany();
        return new CompanyView(c.getId(), c.getName(), c.getCreatedAt());
    }
    static UserView view(User u) {
        return new UserView(u.getId(),u.getFullName(),u.getEmail(),u.getRole().getCode(),u.getActive(),u.getCreatedAt());
    }
    private User target(Actor actor, UUID id) {
        return users.findByIdAndCompany_Id(id,actor.companyId()).orElseThrow(ApiFailure::missing);
    }
    public UserView user(Actor actor, UUID id) {
        operations.authorize(actor,"users.read",false);
        return view(target(actor,id));
    }
    public Users list(Actor actor,int page,int size) {
        operations.authorize(actor,"users.read",false);
        if (page < 0 || size < 1 || size > 100 || (long)page * size > Integer.MAX_VALUE) throw ApiFailure.invalid();
        var order = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.asc("id"));
        var result = users.findByCompany_Id(actor.companyId(), PageRequest.of(page,size,order));
        return new Users(result.stream().map(IdentityService::view).toList(),page,size,result.getTotalElements(),result.getTotalPages());
    }
    private void manageable(User actor, String role) {
        if (!RolePolicy.ROLES.contains(role)) throw ApiFailure.invalid();
        if (!RolePolicy.manages(actor.getRole().getCode(),role)) throw ApiFailure.forbidden();
    }
    private Role assignable(User actor, String code) {
        manageable(actor,code);
        return roles.findByCompany_IdAndCode(actor.getCompany().getId(),code).orElseThrow(ApiFailure::missing);
    }
    @Transactional
    public UserView create(Actor actor, CreateUser body) {
        User admin = operations.authorize(actor,"users.create",true);
        Role role = assignable(admin,body.roleCode());
        quota.requireAvailable(actor.companyId());
        User user = newUser(role,body.fullName(),body.email(),body.password());
        operations.record(admin,"CREATE","User",user.getId());
        return view(user);
    }
    @Transactional
    public UserView update(Actor actor, UUID id, UpdateUser body) {
        User admin = operations.authorize(actor,"users.update",true);
        User user = target(actor,id);
        manageable(admin,user.getRole().getCode());
        Role role = assignable(admin,body.roleCode());
        if (!user.getActive() && body.active()) quota.requireAvailable(actor.companyId());
        if (!role.getId().equals(user.getRole().getId()) || user.getActive() != body.active()) revoke(user);
        user.setRole(role);
        user.setActive(body.active());
        user.setFullName(name(body.fullName()));
        operations.record(admin,"UPDATE","User",id);
        return view(user);
    }
    @Transactional
    public void deactivate(Actor actor, UUID id) {
        User admin = operations.authorize(actor,"users.delete",true);
        User user = target(actor,id);
        manageable(admin,user.getRole().getCode());
        user.setActive(false);
        revoke(user);
        operations.record(admin,"DEACTIVATE","User",id);
    }
    private RoleView view(Role role) {
        return new RoleView(role.getId(),role.getCode(),role.getName(),grants.codesForRole(role.getId()));
    }
    public List<RoleView> roles(Actor actor) {
        operations.authorize(actor,"roles.read",false);
        return roles.findAllByCompany_Id(actor.companyId()).stream().map(this::view).toList();
    }
    public List<PermissionView> permissions(Actor actor) {
        operations.authorize(actor,"permissions.read",false);
        return permissions.findAll().stream().map(p -> new PermissionView(p.getCode(),p.getDescription())).toList();
    }
    @Transactional
    public RoleView edit(Actor actor, UUID id, Grants body) {
        User admin = operations.authorize(actor,"roles.update",true);
        Role role = roles.findByIdAndCompany_Id(id,actor.companyId()).orElseThrow(ApiFailure::missing);
        if (!admin.getRole().getCode().equals("OWNER") || role.getCode().equals("OWNER")) throw ApiFailure.forbidden();
        var requested = body.permissionCodes();
        var selected = permissions.findAll().stream().filter(p -> requested.contains(p.getCode())).toList();
        if (selected.size() != requested.size()) throw ApiFailure.invalid();
        if (!requested.containsAll(RolePolicy.SELF) || requested.stream().anyMatch(p -> !RolePolicy.allows(role.getCode(),p)))
            throw ApiFailure.forbidden();
        grants.clearRole(id);
        selected.forEach(p -> grant(role,p));
        operations.record(admin,"UPDATE_PERMISSIONS","Role",id);
        return view(role);
    }
}
