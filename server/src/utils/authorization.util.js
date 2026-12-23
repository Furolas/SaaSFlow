const ROLE_LEVELS = Object.freeze({
  VIEWER: 10,
  EMPLOYEE: 20,
  MANAGER: 30,
  ADMIN: 40,
  OWNER: 50,
});

const normalizeRole = (roleCode) => {
  return String(roleCode ?? "")
    .trim()
    .toUpperCase();
};

const getRoleLevel = (roleCode) => {
  const normalizedRole = normalizeRole(roleCode);
  return ROLE_LEVELS[normalizedRole] ?? 0;
};

const isKnownRole = (roleCode) => {
  return getRoleLevel(roleCode) > 0;
};

const canManageUser = (actorRoleCode, targetRoleCode) => {
  const actorLevel = getRoleLevel(actorRoleCode);
  const targetLevel = getRoleLevel(targetRoleCode);

  if (!actorLevel || !targetLevel) {
    return false;
  }

  return actorLevel > targetLevel;
};

const canManageRolePermissions = (actorRoleCode, targetRoleCode) => {
  const actorLevel = getRoleLevel(actorRoleCode);
  const targetLevel = getRoleLevel(targetRoleCode);

  if (!actorLevel || !targetLevel) {
    return false;
  }

  // OWNER rolünün permission'ları hiçbir şekilde değiştirilemez.
  if (normalizeRole(targetRoleCode) === "OWNER") {
    return false;
  }

  // Yalnızca kendinden daha düşük seviyedeki rolü yönetebilir.
  return actorLevel > targetLevel;
};

const canAssignRole = (actorRoleCode, roleToAssignCode) => {
  const actorRole = normalizeRole(actorRoleCode);
  const roleToAssign = normalizeRole(roleToAssignCode);

  if (!isKnownRole(actorRole) || !isKnownRole(roleToAssign)) {
    return false;
  }

  // OWNER rolü uygulama içinden atanamaz.
  if (roleToAssign === "OWNER") {
    return false;
  }

  return getRoleLevel(actorRole) > getRoleLevel(roleToAssign);
};

const canChangeUserStatus = ({
  actorUserId,
  actorRoleCode,
  targetUserId,
  targetRoleCode,
  nextStatus,
}) => {
  if (actorUserId === targetUserId) {
    return {
      allowed: false,
      reason: "Kendi hesap durumunuzu değiştiremezsiniz.",
    };
  }

  const normalizedTargetRole = normalizeRole(targetRoleCode);
  const normalizedStatus = String(nextStatus ?? "")
    .trim()
    .toLowerCase();

  if (normalizedTargetRole === "OWNER" && normalizedStatus !== "active") {
    return {
      allowed: false,
      reason: "Sahip hesabı devre dışı bırakılamaz veya engellenemez.",
    };
  }

  if (!canManageUser(actorRoleCode, targetRoleCode)) {
    return {
      allowed: false,
      reason: "Bu roldeki bir kullanıcıyı yönetemezsiniz.",
    };
  }

  return {
    allowed: true,
    reason: null,
  };
};

const canUpdateUser = ({
  actorUserId,
  actorRoleCode,
  targetUserId,
  targetRoleCode,
}) => {
  // Kendi profil bilgilerini ileride ayrı bir /me endpoint'iyle yöneteceğiz.
  if (actorUserId === targetUserId) {
    return {
      allowed: false,
      reason: "Kendi hesabınızı kullanıcı yönetiminden güncelleyemezsiniz.",
    };
  }

  if (!canManageUser(actorRoleCode, targetRoleCode)) {
    return {
      allowed: false,
      reason: "Bu roldeki bir kullanıcıyı güncelleyemezsiniz.",
    };
  }

  return {
    allowed: true,
    reason: null,
  };
};

const canDeleteUser = ({
  actorUserId,
  actorRoleCode,
  targetUserId,
  targetRoleCode,
}) => {
  if (actorUserId === targetUserId) {
    return {
      allowed: false,
      reason: "Kendi hesabınızı silemezsiniz.",
    };
  }

  if (normalizeRole(targetRoleCode) === "OWNER") {
    return {
      allowed: false,
      reason: "Sahip hesabı silinemez.",
    };
  }

  if (!canManageUser(actorRoleCode, targetRoleCode)) {
    return {
      allowed: false,
      reason: "Bu roldeki bir kullanıcıyı silemezsiniz.",
    };
  }

  return {
    allowed: true,
    reason: null,
  };
};

export {
  ROLE_LEVELS,
  normalizeRole,
  getRoleLevel,
  isKnownRole,
  canManageUser,
  canManageRolePermissions,
  canAssignRole,
  canChangeUserStatus,
  canUpdateUser,
  canDeleteUser,
};
