import { Alert, Button, Form, Input } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { CustomerResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { Details } from "@/components/Details";
import { Panel } from "@/components/Panel";
import { useIsAtFrontDesk } from "@/hooks/useStaffMember";
import { saveCustomerDetails, savePhoneNumber } from "@/store/customerProfileSlice";
import { displayPhoneNumber, MAX_PHONE_NUMBER_LENGTH } from "@/utils/phoneNumber";

interface Props {
  customer: CustomerResponse;
  /** Loads the Customer again, whom someone else changed. */
  onOutdated: () => void;
}

/** How to reach the Customer. Customer Service Staff correct it here. */
export function ContactDetails({ customer, onOutdated }: Props) {
  const { t } = useTranslation();
  const isAtFrontDesk = useIsAtFrontDesk();
  const [open, setOpen] = useState<"details" | "phoneNumber">();
  const { name, phoneNumber, email, address } = customer;
  const dialog = {
    customer,
    onOutdated,
    onClose: () => {
      setOpen(undefined);
    },
  };
  return (
    <Panel
      title={t("profile.details")}
      actions={
        isAtFrontDesk && (
          <>
            <Button
              onClick={() => {
                setOpen("details");
              }}
            >
              {t("profile.edit")}
            </Button>
            <Button
              onClick={() => {
                setOpen("phoneNumber");
              }}
            >
              {t("profile.changeNumber")}
            </Button>
          </>
        )
      }
    >
      <Details
        rows={[
          [t("customers.name"), name ?? t("customers.noName")],
          [t("customers.phoneNumber"), displayPhoneNumber(phoneNumber)],
          [t("customers.email"), email],
          [t("customers.address"), address],
        ]}
      />
      {open === "details" && <EditDetails {...dialog} />}
      {open === "phoneNumber" && <ChangeNumber {...dialog} />}
    </Panel>
  );
}

interface DialogProps extends Props {
  onClose: () => void;
}

function EditDetails({ customer, onOutdated, onClose }: DialogProps) {
  const { t } = useTranslation();
  const { id, name, email, address, version } = customer;
  return (
    <ChangeDialog
      title={t("profile.editTitle")}
      submitLabel={t("profile.save")}
      initialValues={{ name: name ?? "", email: email ?? "", address: address ?? "" }}
      change={saveCustomerDetails}
      toRequest={(values: { name: string; email: string; address: string }) => ({
        id,
        details: {
          name: values.name.trim(),
          email: values.email.trim() || null,
          address: values.address.trim() || null,
          version,
        },
      })}
      isRepeatable
      onOutdated={onOutdated}
      onDone={onClose}
      onClose={onClose}
    >
      <Form.Item
        name="name"
        label={t("customers.name")}
        rules={[{ required: true, whitespace: true, message: t("createCustomer.nameRequired") }]}
      >
        <Input autoFocus autoComplete="off" maxLength={200} />
      </Form.Item>
      <Form.Item
        name="email"
        label={t("customers.email")}
        validateTrigger="onSubmit"
        rules={[{ type: "email", message: t("profile.emailInvalid") }]}
      >
        <Input inputMode="email" autoComplete="off" maxLength={254} />
      </Form.Item>
      <Form.Item name="address" label={t("customers.address")}>
        <Input.TextArea autoComplete="off" maxLength={500} autoSize={{ minRows: 2, maxRows: 5 }} />
      </Form.Item>
    </ChangeDialog>
  );
}

function ChangeNumber({ customer, onOutdated, onClose }: DialogProps) {
  const { t } = useTranslation();
  const { id, version, hasCustomerAccount } = customer;
  return (
    <ChangeDialog
      title={t("profile.changeNumber")}
      submitLabel={t("profile.changeNumber")}
      initialValues={{ phoneNumber: "" }}
      change={savePhoneNumber}
      toRequest={({ phoneNumber }: { phoneNumber: string }) => ({
        id,
        change: { phoneNumber, version },
      })}
      fieldOf={{ "duplicate-phone": "phoneNumber", "invalid-phone-number": "phoneNumber" }}
      isRepeatable
      onOutdated={onOutdated}
      onDone={onClose}
      onClose={onClose}
    >
      <div className="mb-5 grid gap-3">
        {hasCustomerAccount && <Alert type="warning" showIcon title={t("profile.accountCloses")} />}
        <Alert type="info" showIcon title={t("profile.takesOver")} />
      </div>
      <Form.Item
        name="phoneNumber"
        label={t("profile.newNumber")}
        validateTrigger="onSubmit"
        rules={[{ required: true, whitespace: true, message: t("lookup.phoneNumberRequired") }]}
      >
        <Input type="tel" autoFocus autoComplete="off" maxLength={MAX_PHONE_NUMBER_LENGTH} />
      </Form.Item>
    </ChangeDialog>
  );
}
