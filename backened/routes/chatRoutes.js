import { Router } from 'express';
import { deleteChatHistory, getChatHistory, handleChatRequest } from '../controllers/chatController.js';

const router = Router();

router.post('/', handleChatRequest);
router.get('/:userId', getChatHistory);
router.delete('/:userId', deleteChatHistory);

export default router;
