export async function getHomeBlocksMock() {
  return [
    {
      id: "home-hero-block",
      type: "home-hero",
      props: {
        backgroundImage: "/static/home/hero-bg.png",
      },
    },
    {
      id: "category-nav-block",
      type: "category-nav",
      props: {},
    },
    {
      id: "hot-rank-tabs-block",
      type: "hot-rank-tabs",
      props: {},
    },
  ]
}
