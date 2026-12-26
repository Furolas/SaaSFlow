package com.saasflow.service;

import com.saasflow.domain.*;
import com.saasflow.repository.*;
import com.saasflow.dto.CrmDtos.*;
import com.saasflow.dto.IdentityDtos.UserView;
import com.saasflow.exception.ApiFailure;
import com.saasflow.security.Actor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class CustomerService {
    private final TenantOperations operations;
    private final SubscriptionService quota;
    private final CustomerRepository customers;
    private final CustomerNoteRepository notes;
    private final LeadRepository leads;

    public CustomerService(TenantOperations operations, SubscriptionService quota, CustomerRepository customers, CustomerNoteRepository notes, LeadRepository leads) {
        this.operations = operations;
        this.quota = quota;
        this.customers = customers;
        this.notes = notes;
        this.leads = leads;
    }

    Customer scoped(Actor actor,UUID id) {
        return customers.findByIdAndCompany_Id(id,actor.companyId()).orElseThrow(ApiFailure::missing);
    }
    private CustomerView view(Customer c) {
        return new CustomerView(c.getId(),c.getFullName(),c.getEmail(),c.getPhone(),c.getCreatedAt(),c.getUpdatedAt());
    }
    public ListPage<CustomerView> list(Actor actor,String search,int page,int size) {
        operations.authorize(actor,"customers.read",false);
        String term = search == null ? "" : search.strip().toLowerCase(Locale.ROOT);
        return ListPage.from(customers.search(actor.companyId(),term,ListPage.request(page,size)).map(this::view));
    }
    public CustomerView get(Actor actor,UUID id) {
        operations.authorize(actor,"customers.read",false);
        return view(scoped(actor,id));
    }
    private void apply(Customer c,CustomerInput body) {
        c.setFullName(body.fullName());
        c.setEmail(body.email());
        c.setPhone(body.phone());
        c.setUpdatedAt(Instant.now());
    }
    @Transactional
    public CustomerView create(Actor actor,CustomerInput body) {
        User user = operations.authorize(actor,"customers.create",true);
        quota.requireCapacity(actor.companyId(),Resource.customers);
        var c = new Customer();
        c.setCompany(user.getCompany());
        c.setCreatedAt(Instant.now());
        apply(c,body);
        customers.saveAndFlush(c);
        operations.record(user,"CREATE","Customer",c.getId());
        return view(c);
    }
    @Transactional
    public CustomerView update(Actor actor,UUID id,CustomerInput body) {
        User user = operations.authorize(actor,"customers.update",true);
        var c = scoped(actor,id);
        apply(c,body);
        operations.record(user,"UPDATE","Customer",id);
        return view(c);
    }
    @Transactional
    public void delete(Actor actor,UUID id) {
        User user = operations.authorize(actor,"customers.delete",true);
        var c = scoped(actor,id);
        if (leads.existsByCustomer_IdAndCompany_Id(id,actor.companyId())) throw new ApiFailure(409,"CONFLICT","Customer has linked leads");
        notes.deleteByCustomer_IdAndCustomer_Company_Id(id,actor.companyId());
        customers.delete(c);
        operations.record(user,"DELETE","Customer",id);
    }
    private NoteView view(CustomerNote n) {
        return new NoteView(n.getId(),n.getText(),n.getAuthorUser().getId(),n.getCreatedAt());
    }
    public ListPage<NoteView> notes(Actor actor,UUID id,int page,int size) {
        operations.authorize(actor,"notes.read",false);
        scoped(actor,id);
        return ListPage.from(notes.findByCustomer_IdAndCustomer_Company_Id(id,actor.companyId(),ListPage.request(page,size)).map(this::view));
    }
    @Transactional
    public NoteView addNote(Actor actor,UUID id,TextInput body) {
        User user = operations.authorize(actor,"notes.create",true);
        var note = new CustomerNote();
        note.setCustomer(scoped(actor,id));
        note.setAuthorUser(user);
        note.setText(body.text());
        note.setCreatedAt(Instant.now());
        notes.save(note);
        operations.record(user,"CREATE","CustomerNote",note.getId());
        return view(note);
    }
    @Transactional
    public void deleteNote(Actor actor,UUID id,UUID noteId) {
        User user = operations.authorize(actor,"notes.delete",true);
        var note = notes.findByIdAndCustomer_IdAndCustomer_Company_Id(noteId,id,actor.companyId()).orElseThrow(ApiFailure::missing);
        if (!user.getId().equals(note.getAuthorUser().getId()) && !Set.of("OWNER","ADMIN").contains(user.getRole().getCode()))
            throw ApiFailure.forbidden();
        notes.delete(note);
        operations.record(user,"DELETE","CustomerNote",noteId);
    }
}
