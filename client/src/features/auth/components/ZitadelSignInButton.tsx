import { themeAtom } from "@/shared/atoms/themeAtom";
import { Button } from "@/shared/components/ui/button";
import { useAtomValue } from "jotai";

export function ZitadelSignInButton() {
  const theme = useAtomValue(themeAtom);

  return (
    <Button type="button" variant="outline" className="w-full">
      {/* {isLoading ? ( */}
      {/*   <Loader2 className="mr-2 size-4 animate-spin" /> */}
      {/* ) : ( */}
      {/*   <GoogleIcon /> */}
      {/* )} */}
      <img
        src={
          theme === "light"
            ? "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/zitadel.svg"
            : "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/zitadel-light.svg"
        }
        className="size-4"
      />
      Continue with Zitadel
    </Button>
  );
}
