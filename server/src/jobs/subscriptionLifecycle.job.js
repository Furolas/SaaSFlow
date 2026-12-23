import cron from "node-cron";

import platformRepository from "../repositories/platform.repository.js";
import platformService from "../services/platform.service.js";
import billingService from "../services/billing.service.js";

const startSubscriptionLifecycleJob = () => {
  // Her saat, saatin başında çalışır.
  cron.schedule("0 * * * *", async () => {
    try {
      console.log("[CRON] Lifecycle sync started.");

      // Dönem sonuna ulaşmış plan değişikliklerini uygula.
      const planChangeResult =
        await billingService.processScheduledPlanChanges();

      console.log("[CRON] Scheduled plan changes:", planChangeResult);

      // Subscription statuslarını güncelle.
      await platformRepository.syncSubscriptionLifecycle();

      // Vadesi geçen faturaları overdue yap.
      await platformRepository.syncInvoiceLifecycle();

      // Süresi dolan Enterprise sözleşmelerini expired yap
      // ve şirketi önceki planına geri döndür.
      const enterpriseLifecycleResult =
        await platformService.syncEnterpriseContractLifecycle();

      console.log(
        "[CRON] Enterprise contract lifecycle:",
        enterpriseLifecycleResult,
      );

      // Eksik recurring faturaları oluştur.
      const invoiceResult = await platformService.generateRecurringInvoices();

      console.log("[CRON] Recurring invoices:", invoiceResult);

      console.log("[CRON] Lifecycle sync completed.");
    } catch (error) {
      console.error("[CRON] Lifecycle sync failed:", error);
    }
  });

  console.log("[CRON] Lifecycle job registered.");
};

export default startSubscriptionLifecycleJob;
