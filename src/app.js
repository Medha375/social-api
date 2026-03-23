import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/users/user.routes.js';
import postRoutes from './modules/posts/post.routes.js';
import likeRoutes from './modules/likes/like.routes.js';
import commentRoutes from './modules/comments/comment.routes.js';
import feedRoutes from './modules/feed/feed.routes.js';
import authMiddleware from './middleware/auth.js';
import rateLimit from './middleware/rateLimit.js';

const swaggerDoc = YAML.load('./swagger.yaml');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Swagger docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Apply rate limiting to all protected routes
app.use('/users', authMiddleware, rateLimit(100, 60));
app.use('/posts', authMiddleware, rateLimit(100, 60));

// Routes
app.use('/oauth', authRoutes);
app.use('/users', userRoutes);
app.use('/posts', postRoutes);
app.use('/', likeRoutes);
app.use('/', commentRoutes);
app.use('/users', feedRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
    }
  });
});

export default app;