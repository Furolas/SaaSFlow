import supabase from "../config/supabase.js";
import teamRepository from "../repositories/team.repository.js";
import ApiError from "../utils/ApiError.js";
import quotaService from "./quota.service.js";

class TeamService {
  async getAllByCompany(companyId, filters = {}) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    return await teamRepository.getAllByCompany(companyId, filters);
  }

  async getById(companyId, teamId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!teamId) {
      throw new ApiError("Takım kimliği zorunludur.", 400);
    }

    const team = await teamRepository.getByIdAndCompany(teamId, companyId);

    if (!team) {
      throw new ApiError("Takım bulunamadı.", 404);
    }

    return team;
  }

  async getMyTeams(companyId, profileId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!profileId) {
      throw new ApiError("Kullanıcı profili bulunamadı.", 400);
    }

    const memberships = await teamRepository.getTeamsByProfileAndCompany(
      profileId,
      companyId,
    );

    return memberships.map((membership) => membership.team).filter(Boolean);
  }

  async createTeam(companyId, teamData) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    await quotaService.assertTeamLimit(companyId);

    const name = teamData?.name?.trim();
    const description = teamData?.description?.trim() || null;

    if (!name) {
      throw new ApiError("Takım adı zorunludur.", 400);
    }

    const createdTeam = await teamRepository.create({
      company_id: companyId,
      name,
      description,
    });

    if (!createdTeam) {
      throw new ApiError("Takım oluşturulamadı.", 400);
    }

    return createdTeam;
  }

  async updateTeam(companyId, teamId, updateData) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!teamId) {
      throw new ApiError("Takım kimliği zorunludur.", 400);
    }

    const existingTeam = await teamRepository.getByIdAndCompany(
      teamId,
      companyId,
    );

    if (!existingTeam) {
      throw new ApiError("Takım bulunamadı.", 404);
    }

    const teamUpdateData = {};

    if (updateData.name !== undefined) {
      const name = updateData.name?.trim();

      if (!name) {
        throw new ApiError("Takım adı boş olamaz.", 400);
      }

      teamUpdateData.name = name;
    }

    if (updateData.description !== undefined) {
      teamUpdateData.description = updateData.description?.trim() || null;
    }

    if (Object.keys(teamUpdateData).length === 0) {
      throw new ApiError("Güncelleme için geçerli alan gönderilmedi.", 400);
    }

    const updatedTeam = await teamRepository.updateByIdAndCompany(
      teamId,
      companyId,
      teamUpdateData,
    );

    if (!updatedTeam) {
      throw new ApiError("Takım güncellenemedi.", 400);
    }

    return updatedTeam;
  }

  async deleteTeam(companyId, teamId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!teamId) {
      throw new ApiError("Takım kimliği zorunludur.", 400);
    }

    const existingTeam = await teamRepository.getByIdAndCompany(
      teamId,
      companyId,
    );

    if (!existingTeam) {
      throw new ApiError("Takım bulunamadı.", 404);
    }

    const deletedTeam = await teamRepository.softDeleteByIdAndCompany(
      teamId,
      companyId,
    );

    if (!deletedTeam) {
      throw new ApiError("Takım silinemedi.", 400);
    }

    return deletedTeam;
  }

  async getDeletedTeams(companyId, filters = {}) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    return await teamRepository.getDeletedByCompany(companyId, filters);
  }

  async restoreTeam(companyId, teamId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!teamId) {
      throw new ApiError("Takım kimliği zorunludur.", 400);
    }

    await quotaService.assertTeamLimit(companyId);

    const restoredTeam = await teamRepository.restoreByIdAndCompany(
      teamId,
      companyId,
    );

    if (!restoredTeam) {
      throw new ApiError("Silinmiş takım bulunamadı.", 404);
    }

    return restoredTeam;
  }

  async getTeamMembers(companyId, teamId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!teamId) {
      throw new ApiError("Takım kimliği zorunludur.", 400);
    }

    const team = await teamRepository.getByIdAndCompany(teamId, companyId);

    if (!team) {
      throw new ApiError("Takım bulunamadı.", 404);
    }

    return teamRepository.getMembersByTeamAndCompany(teamId, companyId);
  }

  async addTeamMember(companyId, teamId, profileId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!teamId) {
      throw new ApiError("Takım kimliği zorunludur.", 400);
    }

    if (!profileId) {
      throw new ApiError("Profil kimliği zorunludur.", 400);
    }

    const team = await teamRepository.getByIdAndCompany(teamId, companyId);

    if (!team) {
      throw new ApiError("Takım bulunamadı.", 404);
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select(
        `
      id,
      company_id,
      full_name,
      email,
      status,
      deleted_at
    `,
      )
      .eq("id", profileId)
      .eq("company_id", companyId)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    if (!profile) {
      throw new ApiError("Kullanıcı bulunamadı.", 404);
    }

    if (profile.deleted_at) {
      throw new ApiError("Silinmiş kullanıcı bir takıma eklenemez.", 400);
    }

    if (profile.status !== "active") {
      throw new ApiError(
        "Sadece aktif kullanıcılar bir takıma eklenebilir.",
        400,
      );
    }

    const existingMembership = await teamRepository.getMembership(
      teamId,
      profileId,
    );

    if (existingMembership) {
      throw new ApiError("Kullanıcı zaten bu takımın üyesi.", 409);
    }

    const member = await teamRepository.addMember(teamId, profileId);

    if (!member) {
      throw new ApiError("Takım üyesi eklenemedi.", 400);
    }

    return member;
  }

  async removeTeamMember(companyId, teamId, profileId) {
    if (!companyId) {
      throw new ApiError("Şirket bulunamadı.", 403);
    }

    if (!teamId) {
      throw new ApiError("Takım kimliği zorunludur.", 400);
    }

    if (!profileId) {
      throw new ApiError("Profil kimliği zorunludur.", 400);
    }

    const team = await teamRepository.getByIdAndCompany(teamId, companyId);

    if (!team) {
      throw new ApiError("Takım bulunamadı.", 404);
    }

    const existingMembership = await teamRepository.getMembership(
      teamId,
      profileId,
    );

    if (!existingMembership) {
      throw new ApiError("Takım üyeliği bulunamadı.", 404);
    }

    const removedMember = await teamRepository.removeMember(teamId, profileId);

    if (!removedMember) {
      throw new ApiError("Takım üyesi çıkarılamadı.", 400);
    }

    return removedMember;
  }
}

export default new TeamService();
