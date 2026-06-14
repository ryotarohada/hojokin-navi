import { describe, it, expect } from "vitest";
import {
  judgeSmallBusiness,
  resolveEligibilityClass,
  SMALL_BUSINESS_LIMITS,
} from "./eligibility";

describe("resolveEligibilityClass", () => {
  it("飲食業は商業・サービス業（5人以下）に分類される", () => {
    expect(resolveEligibilityClass("food")).toBe("commerce_service");
  });
  it("宿泊業は宿泊・娯楽業（20人以下）に分類される", () => {
    expect(resolveEligibilityClass("lodging")).toBe("lodging_entertainment");
  });
  it("製造業は製造業その他（20人以下）に分類される", () => {
    expect(resolveEligibilityClass("manufacturing")).toBe("manufacturing_other");
  });
  it("未知の業種は安全側（製造業その他）に寄せる", () => {
    expect(resolveEligibilityClass("unknown-xyz")).toBe("manufacturing_other");
  });
});

describe("judgeSmallBusiness（SPEC §3.2 境界値）", () => {
  it("商業・サービス業 5人は該当", () => {
    const r = judgeSmallBusiness({ businessCategory: "food", employeeCount: 5 });
    expect(r.eligible).toBe(true);
    expect(r.limit).toBe(5);
  });
  it("商業・サービス業 6人は非該当", () => {
    const r = judgeSmallBusiness({ businessCategory: "food", employeeCount: 6 });
    expect(r.eligible).toBe(false);
  });
  it("宿泊業 20人は該当、21人は非該当", () => {
    expect(
      judgeSmallBusiness({ businessCategory: "lodging", employeeCount: 20 }).eligible,
    ).toBe(true);
    expect(
      judgeSmallBusiness({ businessCategory: "lodging", employeeCount: 21 }).eligible,
    ).toBe(false);
  });
  it("製造業 20人は該当", () => {
    const r = judgeSmallBusiness({
      businessCategory: "manufacturing",
      employeeCount: 20,
    });
    expect(r.eligible).toBe(true);
    expect(r.limit).toBe(20);
  });
  it("従業員0人でも該当（下限）", () => {
    expect(
      judgeSmallBusiness({ businessCategory: "service", employeeCount: 0 }).eligible,
    ).toBe(true);
  });
  it("負数やNaNは非該当（不正入力）", () => {
    expect(
      judgeSmallBusiness({ businessCategory: "food", employeeCount: -1 }).eligible,
    ).toBe(false);
    expect(
      judgeSmallBusiness({ businessCategory: "food", employeeCount: NaN }).eligible,
    ).toBe(false);
  });
});

describe("SMALL_BUSINESS_LIMITS", () => {
  it("3区分の上限が公募要領どおり（5/20/20）", () => {
    expect(SMALL_BUSINESS_LIMITS.commerce_service.limit).toBe(5);
    expect(SMALL_BUSINESS_LIMITS.lodging_entertainment.limit).toBe(20);
    expect(SMALL_BUSINESS_LIMITS.manufacturing_other.limit).toBe(20);
  });
});
