import leadActivityService from "../services/leadActivity.service.js";
import ApiResponse from "../utils/ApiResponse.js";

class LeadActivityController {
  async create(req, res) {
    const { id: leadId } = req.params;
    const currentUserId = req.user.id;

    const { type, description } = req.body;

    const allowedTypes = ["call", "email", "meeting", "note"];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Geçersiz etkinlik türü.",
      });
    }

    if (!description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Açıklama gerekli.",
      });
    }

    const activity = await leadActivityService.createManual(
      leadId,
      currentUserId,
      {
        type,
        description,
      },
    );

    return res
      .status(201)
      .json(
        ApiResponse.success("Potansiyel müşteri etkinliği başarıyla oluşturuldu.", activity),
      );
  }
}

export default new LeadActivityController();

