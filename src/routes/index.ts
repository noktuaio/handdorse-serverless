import { Router } from 'express';
import authRoutes from './auth.routes';
import animalRoutes from './animal.routes';
import treatmentRoutes from './treatment.routes';
import breedRoutes from './breed.routes';
import financeRoutes from './finance.routes';
import corsTestRoute from './cors-test.route';

const router = Router();

// Mount all routes
router.use('/auth', authRoutes);
router.use('/animals', animalRoutes);
router.use('/treatments', treatmentRoutes);
router.use('/breeds', breedRoutes);
router.use('/finances', financeRoutes);
router.use('/cors-test', corsTestRoute); // Rota para testar CORS

export default router;
