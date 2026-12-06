// Recovered from assets/index.e82a8b9d.js
const routes = [
  {
    path: "/",
    component: () => import("layouts/AlterLayout.vue"),
    children: [
      { path: "", component: () => import("pages/MainPage1.vue") },
      { path: "color", component: () => import("pages/MainPage2.vue") },
      // PeekMarket: ASCII tool (new)
      { path: "ascii", component: () => import("pages/AsciiPage.vue") },
      // PeekMarket: MOTION tool (new)
      { path: "motion", component: () => import("pages/MotionPage.vue") },
      // PeekMarket: DRAW editor and the tools TYPE, LINE, ADJUST (new)
      { path: "draw", component: () => import("pages/DrawPage.vue") },
      { path: "type", component: () => import("pages/TypePage.vue") },
      { path: "line", component: () => import("pages/LinePage.vue") },
      { path: "adjust", component: () => import("pages/AdjustPage.vue") },
    ],
  },

  // Always leave this as last one
  { path: "/:catchAll(.*)*", redirect: "/" },
];

export default routes;
