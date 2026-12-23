import auditRepository from "../repositories/audit.repository.js";
import ApiError from "../utils/ApiError.js";

class AuditService {
  async createLog(logData) {
    const {
      companyId,
      profileId = null,
      action,
      entity,
      entityId = null,
      ipAddress = null,
      userAgent = null,
      metadata = null,
      oldValues = null,
      newValues = null,
    } = logData;

    if (!companyId) {
      throw new ApiError("Şirket kimliği zorunludur.", 400);
    }

    if (!action?.trim()) {
      throw new ApiError("Denetim işlemi zorunludur.", 400);
    }

    if (!entity?.trim()) {
      throw new ApiError("Denetim varlığı zorunludur.", 400);
    }

    return auditRepository.create({
      companyId,
      profileId,
      action: action.trim().toUpperCase(),
      entity: entity.trim().toUpperCase(),
      entityId,
      ipAddress,
      userAgent,
      metadata,
      oldValues,
      newValues,
    });
  }

  async getLogsByCompany(companyId, filters = {}) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    return auditRepository.getAllByCompany(companyId, filters);
  }

  async getLogById(companyId, logId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!logId) {
      throw new ApiError("Denetim kaydı kimliği zorunludur.", 400);
    }

    const log = await auditRepository.getByIdAndCompany(logId, companyId);

    if (!log) {
      throw new ApiError("Denetim kaydı bulunamadı.", 404);
    }

    return log;
  }

  async safeCreateLog(logData) {
    try {
      return await this.createLog(logData);
    } catch (error) {
      console.error("Audit log could not be created:", {
        message: error.message,
        action: logData?.action,
        entity: logData?.entity,
        entityId: logData?.entityId,
      });

      return null;
    }
  }
}

export default new AuditService();

