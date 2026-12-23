import leadRepository from "../repositories/lead.repository.js";
import userRepository from "../repositories/user.repository.js";
import leadActivityService from "./leadActivity.service.js";
import companyService from "./company.service.js";
import ApiError from "../utils/ApiError.js";
import quotaService from "./quota.service.js";
import notificationService from "./notification.service.js";

class LeadService {
  async getAllByCompany(
    companyId,
    page = 1,
    limit = 10,
    search = "",
    sort = "created_at",
    order = "desc",
    status = "",
    source = "",
    assignedTo = "",
  ) {
    return await leadRepository.getAllByCompany(
      companyId,
      page,
      limit,
      search,
      sort,
      order,
      status,
      source,
      assignedTo,
    );
  }

  async getPipelineByCompany(
    companyId,
    search = "",
    status = "",
    source = "",
    assignedTo = "",
  ) {
    return await leadRepository.getPipelineByCompany(
      companyId,
      search,
      status,
      source,
      assignedTo,
    );
  }

  async create(currentUserId, leadData) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    await quotaService.assertLeadLimit(company.id);

    const createdLead = await leadRepository.create(company.id, {
      ...leadData,
      created_by: currentUserId,
    });

    try {
      await notificationService.createNotification({
        companyId: company.id,
        profileId: currentUserId,
        title: "Yeni lead oluşturuldu",
        message: `${createdLead.title || "Yeni lead"} başarıyla oluşturuldu.`,
        type: "success",
        link: `/leads/${createdLead.id}`,
      });
    } catch (error) {
      console.error("LEAD CREATE NOTIFICATION ERROR:", error.message);
    }

    return createdLead;
  }

  async getById(currentUserId, leadId) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    const lead = await leadRepository.getById(company.id, leadId);

    if (!lead) {
      throw new ApiError("Potansiyel müşteri bulunamadı.", 404);
    }

    return lead;
  }

  async updateLead(leadId, currentUserId, payload) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    const oldLead = await leadRepository.getById(company.id, leadId);

    if (!oldLead) {
      throw new ApiError("Potansiyel müşteri bulunamadı.", 404);
    }

    if (payload.assigned_to !== undefined) {
      if (payload.assigned_to === "") {
        payload.assigned_to = null;
      }

      if (payload.assigned_to !== null) {
        const assignedUser = await userRepository.getByIdAndCompany(
          payload.assigned_to,
          company.id,
        );

        if (!assignedUser) {
          throw new ApiError("Atanan kullanıcı bu şirkette bulunamadı.", 400);
        }

        if (assignedUser.status !== "active") {
          throw new ApiError(
            "Aktif olmayan kullanıcı bir potansiyel müşteriye atanamaz.",
            400,
          );
        }
      }
    }

    if (payload.status && payload.status !== oldLead.status) {
      if (payload.status === "won" || payload.status === "lost") {
        payload.closed_at = new Date().toISOString();
      } else {
        payload.closed_at = null;
      }
    }

    const updatedLead = await leadRepository.update(
      leadId,
      company.id,
      payload,
    );

    if (
      payload.assigned_to !== undefined &&
      payload.assigned_to !== oldLead.assigned_to
    ) {
      try {
        let oldAssigneeName = "Sorumlu kişi yok";
        let newAssigneeName = "Sorumlu kişi yok";

        if (oldLead.assigned_to) {
          const oldAssignee = await userRepository.getByIdAndCompany(
            oldLead.assigned_to,
            company.id,
          );

          if (oldAssignee) {
            oldAssigneeName =
              oldAssignee.full_name ||
              oldAssignee.email ||
              "Bilinmeyen çalışan";
          }
        }

        if (payload.assigned_to) {
          const newAssignee = await userRepository.getByIdAndCompany(
            payload.assigned_to,
            company.id,
          );

          if (newAssignee) {
            newAssigneeName =
              newAssignee.full_name ||
              newAssignee.email ||
              "Bilinmeyen çalışan";
          }
        }

        await leadActivityService.create({
          lead_id: leadId,
          type: "assignee",
          title: "Sorumlu çalışan değiştirildi",
          description: `${oldAssigneeName} → ${newAssigneeName}`,
          created_by: currentUserId,
        });
      } catch (err) {
        console.error("LEAD ASSIGNEE ACTIVITY ERROR:");
        console.error(err);
      }
    }

    console.log("==========");
    console.log("OLD STATUS:", oldLead.status);
    console.log("NEW STATUS:", payload.status);
    console.log("==========");

    if (payload.status && payload.status !== oldLead.status) {
      console.log("ACTIVITY BLOCK ENTERED");

      try {
        const activity = await leadActivityService.create({
          lead_id: leadId,
          type: "status",
          title: "Durum değiştirildi",
          description: `${oldLead.status} → ${payload.status}`,
          created_by: currentUserId,
        });

        console.log("ACTIVITY CREATED:", activity);
      } catch (err) {
        console.error("LEAD ACTIVITY ERROR:");
        console.error(err);
      }

      if (payload.status === "won" || payload.status === "lost") {
        try {
          const isWon = payload.status === "won";

          await notificationService.createNotification({
            companyId: company.id,
            profileId: currentUserId,
            title: isWon ? "Lead kazanıldı" : "Lead kaybedildi",
            message: isWon
              ? "Satış fırsatı başarıyla kazanıldı."
              : "Satış fırsatı kaybedildi.",
            type: isWon ? "success" : "error",
            link: `/leads/${leadId}`,
          });
        } catch (error) {
          console.error("LEAD STATUS NOTIFICATION ERROR:", error.message);
        }
      }
    }
    if (
      payload.estimated_value !== undefined &&
      Number(payload.estimated_value) !== Number(oldLead.estimated_value)
    ) {
      try {
        await leadActivityService.create({
          lead_id: leadId,
          type: "estimated_value",
          title: "Tahmini tutar değiştirildi",
          description: `${Number(oldLead.estimated_value || 0)} → ${Number(
            payload.estimated_value || 0,
          )}`,
          created_by: currentUserId,
        });
      } catch (err) {
        console.error("LEAD VALUE ACTIVITY ERROR:");
        console.error(err);
      }
    }

    if (payload.source !== undefined && payload.source !== oldLead.source) {
      try {
        await leadActivityService.create({
          lead_id: leadId,
          type: "source",
          title: "Kaynak değiştirildi",
          description: `${oldLead.source || "-"} → ${payload.source || "-"}`,
          created_by: currentUserId,
        });
      } catch (err) {
        console.error("LEAD SOURCE ACTIVITY ERROR:");
        console.error(err);
      }
    }

    if (
      payload.expected_close_date !== undefined &&
      payload.expected_close_date !== oldLead.expected_close_date
    ) {
      try {
        await leadActivityService.create({
          lead_id: leadId,
          type: "expected_close_date",
          title: "Beklenen kapanış tarihi değiştirildi",
          description: `${oldLead.expected_close_date || "-"} → ${
            payload.expected_close_date || "-"
          }`,
          created_by: currentUserId,
        });
      } catch (err) {
        console.error("LEAD CLOSE DATE ACTIVITY ERROR:");
        console.error(err);
      }
    }

    if (payload.notes !== undefined && payload.notes !== oldLead.notes) {
      try {
        await leadActivityService.create({
          lead_id: leadId,
          type: "notes",
          title: "Notlar güncellendi",
          description: "Lead notları güncellendi.",
          created_by: currentUserId,
        });
      } catch (err) {
        console.error("LEAD NOTES ACTIVITY ERROR:");
        console.error(err);
      }
    }

    return updatedLead;
  }

  async deleteLead(leadId, currentUserId) {
    const company = await companyService.getCurrentCompany(currentUserId);

    if (!company) {
      throw new ApiError("Şirket bulunamadı.", 404);
    }

    return await leadRepository.delete(leadId, company.id);
  }

  async getSources(companyId) {
    return await leadRepository.getSources(companyId);
  }
}

export default new LeadService();
