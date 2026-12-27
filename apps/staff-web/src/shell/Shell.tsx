import { Button, Menu } from "antd";
import { useTranslation } from "react-i18next";
import { Link, Navigate, Outlet, useLocation } from "react-router";
import type { StaffMemberResponse } from "../api/generatedApi";
import { LanguageButton } from "../i18n/LanguageButton";
import { switchUser } from "../signIn/signInActions";
import { useAppDispatch } from "../store";
import { Brand } from "./Brand";
import { featuresOf } from "./features";
import { HomeWithoutFeatures } from "./HomeWithoutFeatures";
import { Position } from "./Position";

/** The menu of the person's role and whose Sign-In is in use, around the page that is open. */
export function Shell({ staffMember }: { staffMember: StaffMemberResponse }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { pathname } = useLocation();
  const features = featuresOf(staffMember.role);
  const open = features.find(({ path }) => pathname === path || pathname.startsWith(`${path}/`));
  const [first] = features;

  // The first page of the role, also for an address that this role may not see or that does not exist.
  if (first && !open) {
    return <Navigate to={first.path} replace />;
  }
  if (!first && pathname !== "/") {
    return <Navigate to="/" replace />;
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
          {open ? <Outlet /> : <HomeWithoutFeatures staffMember={staffMember} />}
        </main>
      </div>
    </div>
  );
}
