import { Alert, Button, Menu } from "antd";
import { useTranslation } from "react-i18next";
import { Link, Navigate, Outlet, useLocation } from "react-router";
import type { StaffMemberResponse } from "@/api/generatedTypes";
import { Brand } from "@/components/Brand";
import { LanguageButton } from "@/components/LanguageButton";
import { Position } from "@/components/Position";
import { featureAt, featuresOf } from "@/route/features";
import { HomeWithoutFeatures } from "@/screens/Home/HomeWithoutFeatures";
import { switchUser } from "@/store/signInActions";
import { useAppDispatch } from "@/store/store";

/** The menu of the person's role and whose Sign-In is in use, around the page that is open. */
export function Shell({ staffMember }: { staffMember: StaffMemberResponse }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { pathname } = useLocation();
  const features = featuresOf(staffMember.role);
  const open = featureAt(pathname);
  const [first] = features;
  const isHome = !first && pathname === "/";

  // An address without a page opens the first page of the role.
  if (!open && !isHome) {
    return <Navigate to={first?.path ?? "/"} replace />;
  }
  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr] md:grid-cols-[14rem_minmax(0,1fr)] md:grid-rows-none">
      <aside className="flex flex-col gap-3 bg-rail px-3 py-4 text-white md:gap-9 md:py-6">
        <div className="px-3">
          <Brand />
        </div>
        {first && (
          <nav aria-label={t("shell.menu")}>
            <Menu
              theme="dark"
              mode="inline"
              selectedKeys={open ? [open.path] : []}
              items={features.map(({ path, name, icon }) => ({
                key: path,
                icon,
                label: <Link to={path}>{t(`${name}.title`)}</Link>,
              }))}
            />
          </nav>
        )}
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line bg-white px-6 py-3">
          <p className="mr-auto font-semibold">{t(open ? `${open.name}.title` : "home.title")}</p>
          <LanguageButton />
          <div className="leading-snug">
            <p className="font-semibold">{staffMember.username}</p>
            <p className="text-sm text-muted">
              <Position staffMember={staffMember} />
            </p>
          </div>
          <Button onClick={() => void dispatch(switchUser())}>{t("switchUser.action")}</Button>
        </header>
        <main className="p-6 md:p-8">
          {!open && <HomeWithoutFeatures staffMember={staffMember} />}
          {open &&
            (features.includes(open) ? (
              <Outlet />
            ) : (
              <Alert
                type="warning"
                showIcon
                title={t("shell.denied", { page: t(`${open.name}.title`) })}
              />
            ))}
        </main>
      </div>
    </div>
  );
}
