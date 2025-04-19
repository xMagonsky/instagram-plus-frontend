import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("front-page", "./routes/front-pages/index.tsx"),
    route("login", "./routes/front-pages/login.tsx"), 
] satisfies RouteConfig;
