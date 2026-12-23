import invitationService from "../services/invitation.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

class InvitationController {
  createInvitation = asyncHandler(async (req, res) => {
    const result = await invitationService.createInvitation(
      req.user.id,
      req.body,
    );

    return res
      .status(201)
      .json(ApiResponse.success("Davet başarıyla oluşturuldu.", result));
  });

  getInvitation = asyncHandler(async (req, res) => {
    const result = await invitationService.getInvitationByToken(
      req.params.token,
    );

    return res
      .status(200)
      .json(ApiResponse.success("Davet başarıyla alındı.", result));
  });

  registerWithInvitation = asyncHandler(async (req, res) => {
    const result = await invitationService.registerWithInvitation(
      req.params.token,
      req.body,
    );

    return res
      .status(201)
      .json(ApiResponse.success("Hesap başarıyla oluşturuldu.", result));
  });
}

export default new InvitationController();

