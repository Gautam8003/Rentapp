import HomeSections from "@/components/HomeSections";
import { HOME_DESCRIPTION, HOME_TITLE, buildMetadata } from "@/config/seo";

export const metadata = {
  ...buildMetadata({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
  }),
  title: { absolute: HOME_TITLE },
};

export default function Home() {
  return <HomeSections />;
}
