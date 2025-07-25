import express from 'express';
import {
  getPaymentAccounts,
  createPaymentAccount,
  updatePaymentAccount,
  deletePaymentAccount,
} from '../controllers/paymentAccountController.js';

const router = express.Router();

router.get('/', getPaymentAccounts);
router.post('/', createPaymentAccount);
router.put('/:id', updatePaymentAccount);
router.delete('/:id', deletePaymentAccount);

export default router;
