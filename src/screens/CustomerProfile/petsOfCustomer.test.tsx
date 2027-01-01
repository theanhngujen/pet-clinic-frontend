import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { holdAnswers } from "@/testing/answers";
import { api, hoa, lan, miu, refuse, withoutName } from "@/testing/fakeApi";
import { openApp } from "@/testing/openApp";

const PETS = "*/api/v1/customers/:id/pets";

const pets = async () => within(await screen.findByRole("region", { name: "Thú cưng" }));

beforeEach(() => {
  api.signedInAs = lan;
});

describe("The Pets of a Customer", () => {
  it("lists the active ones with their species and breed", async () => {
    Object.assign(api.db.pets[1] ?? {}, { status: "DECEASED" });
    api.db.pets.push({ ...miu, id: "id-of-bong", name: "Bông" });
    openApp(`/customers/${hoa.id}`);

    const list = await pets();
    expect(await list.findByRole("row", { name: /^Mochi Chó Poodle/ })).toBeVisible();
    expect(list.getByRole("row", { name: /^Bông Mèo Chưa rõ/ })).toBeVisible();
    expect(list.queryByText("Miu")).not.toBeInTheDocument();
  });

  it("says when there are none", async () => {
    openApp(`/customers/${withoutName.id}`);

    expect(await (await pets()).findByText("Khách hàng chưa có thú cưng nào.")).toBeVisible();
  });

  it("says that they are loading, beside the details", async () => {
    const { released, release } = holdAnswers();
    api.server.use(
      http.get(PETS, async () => {
        await released;
        return HttpResponse.json([]);
      }),
    );
    openApp(`/customers/${hoa.id}`);

    expect(await screen.findByText("Đang tải thú cưng…")).toBeVisible();
    expect(screen.getByText("Nguyễn Thị Hoa")).toBeVisible();
    release();
    expect(await screen.findByText("Khách hàng chưa có thú cưng nào.")).toBeVisible();
  });

  it("loads them again on request after a failure", async () => {
    api.server.use(http.get(PETS, () => refuse(503, "service-unavailable"), { once: true }));
    const { user } = openApp(`/customers/${hoa.id}`);

    expect(await screen.findByText("Không thể tải thú cưng.")).toBeVisible();
    await user.click((await pets()).getByRole("button", { name: "Thử lại" }));
    expect(await screen.findByText("Mochi")).toBeVisible();
  });
});
