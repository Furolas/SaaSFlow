import leadActivityRepository from "../repositories/leadActivity.repository.js";
import leadRepository from "../repositories/lead.repository.js";
import companyService from "./company.service.js";
import ApiError from "../utils/ApiError.js";

class LeadActivityService {
  async create(data) {
    return await leadActivityRepository.create(data);
  }

  async createManual(leadId, currentUserId, payload) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    const lead = await leadRepository.getById(company.id, leadId);

    if (!lead) {
      throw new ApiError("Potansiyel müşteri bulunamadı.", 404);
    }

    const allowedTypes = ["call", "email", "meeting", "note"];

    if (!allowedTypes.includes(payload.type)) {
      throw new ApiError("Geçersiz etkinlik türü.", 400);
    }

    if (!payload.description?.trim()) {
      throw new ApiError("Açıklama gerekli.", 400);
    }

    const titles = {
      call: "Telefon görüşmesi",
      email: "E-posta",
      meeting: "Toplantı",
      note: "Not eklendi",
    };

    return await leadActivityRepository.create({
      lead_id: leadId,
      type: payload.type,
      title: titles[payload.type],
      description: payload.description.trim(),
      created_by: currentUserId,
    });
  }

  async getByLead(leadId) {
    return await leadActivityRepository.getByLead(leadId);
  }
}

export default new LeadActivityService();
