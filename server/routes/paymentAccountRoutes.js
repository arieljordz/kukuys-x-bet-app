import express from 'express';
import {
  getPaymentAccounts,
  createPaymentAccount,
  updatePaymentAccount,
  deletePaymentAccount,
} from '../controllers/paymentAccountController.js';
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.get('/', getPaymentAccounts);
router.post("/", upload.single("qrCode"), createPaymentAccount);
router.put("/:id", upload.single("qrCode"), updatePaymentAccount);
router.delete('/:id', deletePaymentAccount);

export default router;
