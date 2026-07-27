import { Router } from "express";

type TModuleRoutes = {
  path: string;
  route: Router;
};

const router = Router();

const moduleRouters: TModuleRoutes[] = [

] 

moduleRouters.forEach((route) => router.use(route.path, route.route));

export default router;