import { redirect } from "next/navigation";

const Welcome = () => {
    redirect("/projects/local");
};

export default Welcome;
