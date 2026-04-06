import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import competitionsRouter from "./competitions";
import teamsRouter from "./teams";
import submissionsRouter from "./submissions";
import evaluationsRouter from "./evaluations";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(competitionsRouter);
router.use(teamsRouter);
router.use(submissionsRouter);
router.use(evaluationsRouter);
router.use(dashboardRouter);

export default router;
