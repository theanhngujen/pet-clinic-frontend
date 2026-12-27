import { emptyApi as api } from "./emptyApi";
export const addTagTypes = [
  "visit-controller",
  "surgery-controller",
  "service-performed-controller",
  "vaccine-controller",
  "service-controller",
  "service-category-controller",
  "pet-controller",
  "pet-photo-controller",
  "medicine-controller",
  "invoice-controller",
  "customer-controller",
  "current-customer-controller",
  "clinic-controller",
  "slot-capacity-controller",
  "opening-hours-controller",
  "automatic-billing-controller",
  "vaccination-controller",
  "prescription-controller",
  "microchip-implant-controller",
  "health-certificate-controller",
  "anesthesia-consent-controller",
  "staff-member-controller",
  "microchip-controller",
  "pay-os-webhook-controller",
  "customer-pet-controller",
  "own-pet-controller",
  "own-invoice-controller",
  "own-device-controller",
  "own-appointment-controller",
  "clinic-visit-controller",
  "closure-day-controller",
  "clinic-appointment-controller",
  "staff-sign-in-controller",
  "customer-sign-in-controller",
  "appointment-controller",
  "visit-invoice-controller",
  "current-staff-member-controller",
  "report-controller",
  "pet-visit-controller",
  "vaccination-record-controller",
  "pet-health-certificate-controller",
  "own-pet-history-controller",
  "clinic-veterinarian-controller",
  "vaccination-call-controller",
  "time-slot-controller",
  "clinic-invoice-controller",
] as const;
const injectedRtkApi = api
  .enhanceEndpoints({
    addTagTypes,
  })
  .injectEndpoints({
    endpoints: (build) => ({
      visitRecordWeight: build.mutation<
        VisitRecordWeightApiResponse,
        VisitRecordWeightApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/weight`,
          method: "PUT",
          body: queryArg.recordWeightRequest,
        }),
        invalidatesTags: ["visit-controller"],
      }),
      surgeryEdit: build.mutation<SurgeryEditApiResponse, SurgeryEditApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/surgeries/${queryArg.surgeryId}`,
          method: "PUT",
          body: queryArg.editSurgeryRequest,
        }),
        invalidatesTags: ["surgery-controller"],
      }),
      servicePerformedOverridePrice: build.mutation<
        ServicePerformedOverridePriceApiResponse,
        ServicePerformedOverridePriceApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/services/${queryArg.servicePerformedId}/price`,
          method: "PUT",
          body: queryArg.overridePriceRequest,
        }),
        invalidatesTags: ["service-performed-controller"],
      }),
      visitWriteMedicalRecord: build.mutation<
        VisitWriteMedicalRecordApiResponse,
        VisitWriteMedicalRecordApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/medical-record`,
          method: "PUT",
          body: queryArg.writeMedicalRecordRequest,
        }),
        invalidatesTags: ["visit-controller"],
      }),
      vaccineGet: build.query<VaccineGetApiResponse, VaccineGetApiArg>({
        query: (queryArg) => ({ url: `/api/v1/vaccines/${queryArg.id}` }),
        providesTags: ["vaccine-controller"],
      }),
      vaccineEdit: build.mutation<VaccineEditApiResponse, VaccineEditApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/vaccines/${queryArg.id}`,
          method: "PUT",
          body: queryArg.editVaccineRequest,
        }),
        invalidatesTags: ["vaccine-controller"],
      }),
      serviceGet: build.query<ServiceGetApiResponse, ServiceGetApiArg>({
        query: (queryArg) => ({ url: `/api/v1/services/${queryArg.id}` }),
        providesTags: ["service-controller"],
      }),
      serviceEdit: build.mutation<ServiceEditApiResponse, ServiceEditApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/services/${queryArg.id}`,
          method: "PUT",
          body: queryArg.editServiceRequest,
        }),
        invalidatesTags: ["service-controller"],
      }),
      serviceCategoryGet: build.query<
        ServiceCategoryGetApiResponse,
        ServiceCategoryGetApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/service-categories/${queryArg.id}`,
        }),
        providesTags: ["service-category-controller"],
      }),
      serviceCategoryEdit: build.mutation<
        ServiceCategoryEditApiResponse,
        ServiceCategoryEditApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/service-categories/${queryArg.id}`,
          method: "PUT",
          body: queryArg.editServiceCategoryRequest,
        }),
        invalidatesTags: ["service-category-controller"],
      }),
      petGet: build.query<PetGetApiResponse, PetGetApiArg>({
        query: (queryArg) => ({ url: `/api/v1/pets/${queryArg.id}` }),
        providesTags: ["pet-controller"],
      }),
      petEdit: build.mutation<PetEditApiResponse, PetEditApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/pets/${queryArg.id}`,
          method: "PUT",
          body: queryArg.editPetRequest,
        }),
        invalidatesTags: ["pet-controller"],
      }),
      petPhotoAttach: build.mutation<
        PetPhotoAttachApiResponse,
        PetPhotoAttachApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/pets/${queryArg.id}/photo`,
          method: "PUT",
          body: queryArg.attachPhotoRequest,
        }),
        invalidatesTags: ["pet-photo-controller"],
      }),
      medicineGet: build.query<MedicineGetApiResponse, MedicineGetApiArg>({
        query: (queryArg) => ({ url: `/api/v1/medicines/${queryArg.id}` }),
        providesTags: ["medicine-controller"],
      }),
      medicineEdit: build.mutation<MedicineEditApiResponse, MedicineEditApiArg>(
        {
          query: (queryArg) => ({
            url: `/api/v1/medicines/${queryArg.id}`,
            method: "PUT",
            body: queryArg.editMedicineRequest,
          }),
          invalidatesTags: ["medicine-controller"],
        },
      ),
      invoiceEdit: build.mutation<InvoiceEditApiResponse, InvoiceEditApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/invoices/${queryArg.id}`,
          method: "PUT",
          body: queryArg.editInvoiceRequest,
        }),
        invalidatesTags: ["invoice-controller"],
      }),
      invoiceDelete: build.mutation<
        InvoiceDeleteApiResponse,
        InvoiceDeleteApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/invoices/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["invoice-controller"],
      }),
      customerGet: build.query<CustomerGetApiResponse, CustomerGetApiArg>({
        query: (queryArg) => ({ url: `/api/v1/customers/${queryArg.id}` }),
        providesTags: ["customer-controller"],
      }),
      customerEditDetails: build.mutation<
        CustomerEditDetailsApiResponse,
        CustomerEditDetailsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/${queryArg.id}`,
          method: "PUT",
          body: queryArg.editCustomerDetailsRequest,
        }),
        invalidatesTags: ["customer-controller"],
      }),
      currentCustomerGet: build.query<
        CurrentCustomerGetApiResponse,
        CurrentCustomerGetApiArg
      >({
        query: () => ({ url: `/api/v1/customers/me` }),
        providesTags: ["current-customer-controller"],
      }),
      currentCustomerEditDetails: build.mutation<
        CurrentCustomerEditDetailsApiResponse,
        CurrentCustomerEditDetailsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me`,
          method: "PUT",
          body: queryArg.editCustomerDetailsRequest,
        }),
        invalidatesTags: ["current-customer-controller"],
      }),
      clinicGet: build.query<ClinicGetApiResponse, ClinicGetApiArg>({
        query: (queryArg) => ({ url: `/api/v1/clinics/${queryArg.id}` }),
        providesTags: ["clinic-controller"],
      }),
      clinicEdit: build.mutation<ClinicEditApiResponse, ClinicEditApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}`,
          method: "PUT",
          body: queryArg.editClinicRequest,
        }),
        invalidatesTags: ["clinic-controller"],
      }),
      slotCapacityGet: build.query<
        SlotCapacityGetApiResponse,
        SlotCapacityGetApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/slot-capacities`,
        }),
        providesTags: ["slot-capacity-controller"],
      }),
      slotCapacitySet: build.mutation<
        SlotCapacitySetApiResponse,
        SlotCapacitySetApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/slot-capacities`,
          method: "PUT",
          body: queryArg.setSlotCapacitiesRequest,
        }),
        invalidatesTags: ["slot-capacity-controller"],
      }),
      openingHoursGet: build.query<
        OpeningHoursGetApiResponse,
        OpeningHoursGetApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/opening-hours`,
        }),
        providesTags: ["opening-hours-controller"],
      }),
      openingHoursSet: build.mutation<
        OpeningHoursSetApiResponse,
        OpeningHoursSetApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/opening-hours`,
          method: "PUT",
          body: queryArg.setOpeningHoursRequest,
        }),
        invalidatesTags: ["opening-hours-controller"],
      }),
      automaticBillingOfMicrochipImplants: build.query<
        AutomaticBillingOfMicrochipImplantsApiResponse,
        AutomaticBillingOfMicrochipImplantsApiArg
      >({
        query: () => ({ url: `/api/v1/automatic-billing/microchip-implants` }),
        providesTags: ["automatic-billing-controller"],
      }),
      automaticBillingChooseForMicrochipImplants: build.mutation<
        AutomaticBillingChooseForMicrochipImplantsApiResponse,
        AutomaticBillingChooseForMicrochipImplantsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/automatic-billing/microchip-implants`,
          method: "PUT",
          body: queryArg.chooseBilledServiceRequest,
        }),
        invalidatesTags: ["automatic-billing-controller"],
      }),
      automaticBillingOfHealthCertificates: build.query<
        AutomaticBillingOfHealthCertificatesApiResponse,
        AutomaticBillingOfHealthCertificatesApiArg
      >({
        query: () => ({ url: `/api/v1/automatic-billing/health-certificates` }),
        providesTags: ["automatic-billing-controller"],
      }),
      automaticBillingChooseForHealthCertificates: build.mutation<
        AutomaticBillingChooseForHealthCertificatesApiResponse,
        AutomaticBillingChooseForHealthCertificatesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/automatic-billing/health-certificates`,
          method: "PUT",
          body: queryArg.chooseBilledServiceRequest,
        }),
        invalidatesTags: ["automatic-billing-controller"],
      }),
      vaccinationVaccinate: build.mutation<
        VaccinationVaccinateApiResponse,
        VaccinationVaccinateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/vaccinations`,
          method: "POST",
          body: queryArg.vaccinateRequest,
        }),
        invalidatesTags: ["vaccination-controller"],
      }),
      surgeryStart: build.mutation<SurgeryStartApiResponse, SurgeryStartApiArg>(
        {
          query: (queryArg) => ({
            url: `/api/v1/visits/${queryArg.id}/surgeries`,
            method: "POST",
          }),
          invalidatesTags: ["surgery-controller"],
        },
      ),
      surgeryFinish: build.mutation<
        SurgeryFinishApiResponse,
        SurgeryFinishApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/surgeries/${queryArg.surgeryId}/finish`,
          method: "POST",
          body: queryArg.finishSurgeryRequest,
        }),
        invalidatesTags: ["surgery-controller"],
      }),
      servicePerformedList: build.query<
        ServicePerformedListApiResponse,
        ServicePerformedListApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/services`,
        }),
        providesTags: ["service-performed-controller"],
      }),
      servicePerformedAdd: build.mutation<
        ServicePerformedAddApiResponse,
        ServicePerformedAddApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/services`,
          method: "POST",
          body: queryArg.addServiceRequest,
        }),
        invalidatesTags: ["service-performed-controller"],
      }),
      prescriptionList: build.query<
        PrescriptionListApiResponse,
        PrescriptionListApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/prescription/medicines`,
        }),
        providesTags: ["prescription-controller"],
      }),
      prescriptionPrescribe: build.mutation<
        PrescriptionPrescribeApiResponse,
        PrescriptionPrescribeApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/prescription/medicines`,
          method: "POST",
          body: queryArg.prescribeRequest,
        }),
        invalidatesTags: ["prescription-controller"],
      }),
      microchipImplantImplant: build.mutation<
        MicrochipImplantImplantApiResponse,
        MicrochipImplantImplantApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/microchip-implants`,
          method: "POST",
          body: queryArg.implantMicrochipRequest,
        }),
        invalidatesTags: ["microchip-implant-controller"],
      }),
      healthCertificateIssue: build.mutation<
        HealthCertificateIssueApiResponse,
        HealthCertificateIssueApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/health-certificates`,
          method: "POST",
          body: queryArg.issueHealthCertificateRequest,
        }),
        invalidatesTags: ["health-certificate-controller"],
      }),
      healthCertificateRevoke: build.mutation<
        HealthCertificateRevokeApiResponse,
        HealthCertificateRevokeApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/health-certificates/${queryArg.healthCertificateId}/revoke`,
          method: "POST",
          body: queryArg.revokeHealthCertificateRequest,
        }),
        invalidatesTags: ["health-certificate-controller"],
      }),
      visitGoOnWithoutAnesthesiaConsent: build.mutation<
        VisitGoOnWithoutAnesthesiaConsentApiResponse,
        VisitGoOnWithoutAnesthesiaConsentApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/go-on-without-anesthesia-consent`,
          method: "POST",
          body: queryArg.goOnWithoutAnesthesiaConsentRequest,
        }),
        invalidatesTags: ["visit-controller"],
      }),
      visitComplete: build.mutation<
        VisitCompleteApiResponse,
        VisitCompleteApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/complete`,
          method: "POST",
        }),
        invalidatesTags: ["visit-controller"],
      }),
      anesthesiaConsentList: build.query<
        AnesthesiaConsentListApiResponse,
        AnesthesiaConsentListApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/anesthesia-consents`,
        }),
        providesTags: ["anesthesia-consent-controller"],
      }),
      anesthesiaConsentRecord: build.mutation<
        AnesthesiaConsentRecordApiResponse,
        AnesthesiaConsentRecordApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/anesthesia-consents`,
          method: "POST",
          body: queryArg.recordAnesthesiaConsentRequest,
        }),
        invalidatesTags: ["anesthesia-consent-controller"],
      }),
      anesthesiaConsentStartPhotoUpload: build.mutation<
        AnesthesiaConsentStartPhotoUploadApiResponse,
        AnesthesiaConsentStartPhotoUploadApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/anesthesia-consents/photo-uploads`,
          method: "POST",
          body: queryArg.startPhotoUploadRequest,
        }),
        invalidatesTags: ["anesthesia-consent-controller"],
      }),
      visitAddAddendum: build.mutation<
        VisitAddAddendumApiResponse,
        VisitAddAddendumApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/addenda`,
          method: "POST",
          body: queryArg.addAddendumRequest,
        }),
        invalidatesTags: ["visit-controller"],
      }),
      vaccineList: build.query<VaccineListApiResponse, VaccineListApiArg>({
        query: () => ({ url: `/api/v1/vaccines` }),
        providesTags: ["vaccine-controller"],
      }),
      vaccineCreate: build.mutation<
        VaccineCreateApiResponse,
        VaccineCreateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/vaccines`,
          method: "POST",
          body: queryArg.createVaccineRequest,
        }),
        invalidatesTags: ["vaccine-controller"],
      }),
      vaccineDeactivate: build.mutation<
        VaccineDeactivateApiResponse,
        VaccineDeactivateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/vaccines/${queryArg.id}/deactivate`,
          method: "POST",
        }),
        invalidatesTags: ["vaccine-controller"],
      }),
      staffMemberList: build.query<
        StaffMemberListApiResponse,
        StaffMemberListApiArg
      >({
        query: () => ({ url: `/api/v1/staff` }),
        providesTags: ["staff-member-controller"],
      }),
      staffMemberCreate: build.mutation<
        StaffMemberCreateApiResponse,
        StaffMemberCreateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/staff`,
          method: "POST",
          body: queryArg.createStaffMemberRequest,
        }),
        invalidatesTags: ["staff-member-controller"],
      }),
      staffMemberResetPassword: build.mutation<
        StaffMemberResetPasswordApiResponse,
        StaffMemberResetPasswordApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/staff/${queryArg.id}/reset-password`,
          method: "POST",
          body: queryArg.resetStaffPasswordRequest,
        }),
        invalidatesTags: ["staff-member-controller"],
      }),
      staffMemberMove: build.mutation<
        StaffMemberMoveApiResponse,
        StaffMemberMoveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/staff/${queryArg.id}/move`,
          method: "POST",
          body: queryArg.moveStaffMemberRequest,
        }),
        invalidatesTags: ["staff-member-controller"],
      }),
      staffMemberDeactivate: build.mutation<
        StaffMemberDeactivateApiResponse,
        StaffMemberDeactivateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/staff/${queryArg.id}/deactivate`,
          method: "POST",
        }),
        invalidatesTags: ["staff-member-controller"],
      }),
      serviceList: build.query<ServiceListApiResponse, ServiceListApiArg>({
        query: () => ({ url: `/api/v1/services` }),
        providesTags: ["service-controller"],
      }),
      serviceCreate: build.mutation<
        ServiceCreateApiResponse,
        ServiceCreateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/services`,
          method: "POST",
          body: queryArg.createServiceRequest,
        }),
        invalidatesTags: ["service-controller"],
      }),
      serviceDeactivate: build.mutation<
        ServiceDeactivateApiResponse,
        ServiceDeactivateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/services/${queryArg.id}/deactivate`,
          method: "POST",
        }),
        invalidatesTags: ["service-controller"],
      }),
      serviceCategoryList: build.query<
        ServiceCategoryListApiResponse,
        ServiceCategoryListApiArg
      >({
        query: () => ({ url: `/api/v1/service-categories` }),
        providesTags: ["service-category-controller"],
      }),
      serviceCategoryCreate: build.mutation<
        ServiceCategoryCreateApiResponse,
        ServiceCategoryCreateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/service-categories`,
          method: "POST",
          body: queryArg.createServiceCategoryRequest,
        }),
        invalidatesTags: ["service-category-controller"],
      }),
      serviceCategoryDeactivate: build.mutation<
        ServiceCategoryDeactivateApiResponse,
        ServiceCategoryDeactivateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/service-categories/${queryArg.id}/deactivate`,
          method: "POST",
        }),
        invalidatesTags: ["service-category-controller"],
      }),
      petPhotoStartUpload: build.mutation<
        PetPhotoStartUploadApiResponse,
        PetPhotoStartUploadApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/pets/${queryArg.id}/photo-uploads`,
          method: "POST",
          body: queryArg.startPhotoUploadRequest,
        }),
        invalidatesTags: ["pet-photo-controller"],
      }),
      microchipRecord: build.mutation<
        MicrochipRecordApiResponse,
        MicrochipRecordApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/pets/${queryArg.id}/microchip`,
          method: "POST",
          body: queryArg.recordMicrochipRequest,
        }),
        invalidatesTags: ["microchip-controller"],
      }),
      microchipCorrectNumber: build.mutation<
        MicrochipCorrectNumberApiResponse,
        MicrochipCorrectNumberApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/pets/${queryArg.id}/microchip/correct`,
          method: "POST",
          body: queryArg.correctMicrochipNumberRequest,
        }),
        invalidatesTags: ["microchip-controller"],
      }),
      petMarkNoLongerOwned: build.mutation<
        PetMarkNoLongerOwnedApiResponse,
        PetMarkNoLongerOwnedApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/pets/${queryArg.id}/mark-no-longer-owned`,
          method: "POST",
        }),
        invalidatesTags: ["pet-controller"],
      }),
      petMarkDeceased: build.mutation<
        PetMarkDeceasedApiResponse,
        PetMarkDeceasedApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/pets/${queryArg.id}/mark-deceased`,
          method: "POST",
        }),
        invalidatesTags: ["pet-controller"],
      }),
      payOsWebhookReceive: build.mutation<
        PayOsWebhookReceiveApiResponse,
        PayOsWebhookReceiveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/payos-webhooks`,
          method: "POST",
          body: queryArg.payOsWebhookRequest,
        }),
        invalidatesTags: ["pay-os-webhook-controller"],
      }),
      medicineList: build.query<MedicineListApiResponse, MedicineListApiArg>({
        query: () => ({ url: `/api/v1/medicines` }),
        providesTags: ["medicine-controller"],
      }),
      medicineCreate: build.mutation<
        MedicineCreateApiResponse,
        MedicineCreateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/medicines`,
          method: "POST",
          body: queryArg.createMedicineRequest,
        }),
        invalidatesTags: ["medicine-controller"],
      }),
      medicineDeactivate: build.mutation<
        MedicineDeactivateApiResponse,
        MedicineDeactivateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/medicines/${queryArg.id}/deactivate`,
          method: "POST",
        }),
        invalidatesTags: ["medicine-controller"],
      }),
      invoiceRefund: build.mutation<
        InvoiceRefundApiResponse,
        InvoiceRefundApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/invoices/${queryArg.id}/refunds`,
          method: "POST",
          body: queryArg.refundRequest,
        }),
        invalidatesTags: ["invoice-controller"],
      }),
      invoiceRequestPaymentLink: build.mutation<
        InvoiceRequestPaymentLinkApiResponse,
        InvoiceRequestPaymentLinkApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/invoices/${queryArg.id}/payment-links`,
          method: "POST",
        }),
        invalidatesTags: ["invoice-controller"],
      }),
      invoicePayInCash: build.mutation<
        InvoicePayInCashApiResponse,
        InvoicePayInCashApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/invoices/${queryArg.id}/cash-payments`,
          method: "POST",
          body: queryArg.payInCashRequest,
        }),
        invalidatesTags: ["invoice-controller"],
      }),
      customerFindByPhoneNumber: build.query<
        CustomerFindByPhoneNumberApiResponse,
        CustomerFindByPhoneNumberApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers`,
          params: {
            phoneNumber: queryArg.phoneNumber,
          },
        }),
        providesTags: ["customer-controller"],
      }),
      customerCreate: build.mutation<
        CustomerCreateApiResponse,
        CustomerCreateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers`,
          method: "POST",
          body: queryArg.createCustomerRequest,
        }),
        invalidatesTags: ["customer-controller"],
      }),
      customerChangePhoneNumber: build.mutation<
        CustomerChangePhoneNumberApiResponse,
        CustomerChangePhoneNumberApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/${queryArg.id}/change-phone-number`,
          method: "POST",
          body: queryArg.changePhoneNumberRequest,
        }),
        invalidatesTags: ["customer-controller"],
      }),
      customerPetList: build.query<
        CustomerPetListApiResponse,
        CustomerPetListApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/${queryArg.customerId}/pets`,
        }),
        providesTags: ["customer-pet-controller"],
      }),
      customerPetAdd: build.mutation<
        CustomerPetAddApiResponse,
        CustomerPetAddApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/${queryArg.customerId}/pets`,
          method: "POST",
          body: queryArg.petRequest,
        }),
        invalidatesTags: ["customer-pet-controller"],
      }),
      ownPetList: build.query<OwnPetListApiResponse, OwnPetListApiArg>({
        query: () => ({ url: `/api/v1/customers/me/pets` }),
        providesTags: ["own-pet-controller"],
      }),
      ownPetAdd: build.mutation<OwnPetAddApiResponse, OwnPetAddApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/pets`,
          method: "POST",
          body: queryArg.petRequest,
        }),
        invalidatesTags: ["own-pet-controller"],
      }),
      ownInvoiceRequestPaymentLink: build.mutation<
        OwnInvoiceRequestPaymentLinkApiResponse,
        OwnInvoiceRequestPaymentLinkApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/invoices/${queryArg.id}/payment-links`,
          method: "POST",
        }),
        invalidatesTags: ["own-invoice-controller"],
      }),
      ownDeviceRegister: build.mutation<
        OwnDeviceRegisterApiResponse,
        OwnDeviceRegisterApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/devices`,
          method: "POST",
          body: queryArg.registerDeviceRequest,
        }),
        invalidatesTags: ["own-device-controller"],
      }),
      ownAppointmentBook: build.mutation<
        OwnAppointmentBookApiResponse,
        OwnAppointmentBookApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/appointments`,
          method: "POST",
          body: queryArg.bookAppointmentRequest,
        }),
        invalidatesTags: ["own-appointment-controller"],
      }),
      ownAppointmentCancel: build.mutation<
        OwnAppointmentCancelApiResponse,
        OwnAppointmentCancelApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/appointments/${queryArg.id}/cancel`,
          method: "POST",
        }),
        invalidatesTags: ["own-appointment-controller"],
      }),
      clinicList: build.query<ClinicListApiResponse, ClinicListApiArg>({
        query: () => ({ url: `/api/v1/clinics` }),
        providesTags: ["clinic-controller"],
      }),
      clinicCreate: build.mutation<ClinicCreateApiResponse, ClinicCreateApiArg>(
        {
          query: (queryArg) => ({
            url: `/api/v1/clinics`,
            method: "POST",
            body: queryArg.createClinicRequest,
          }),
          invalidatesTags: ["clinic-controller"],
        },
      ),
      clinicVisitOnDate: build.query<
        ClinicVisitOnDateApiResponse,
        ClinicVisitOnDateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/visits`,
          params: {
            date: queryArg.date,
          },
        }),
        providesTags: ["clinic-visit-controller"],
      }),
      clinicVisitStart: build.mutation<
        ClinicVisitStartApiResponse,
        ClinicVisitStartApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/visits`,
          method: "POST",
          body: queryArg.startVisitRequest,
        }),
        invalidatesTags: ["clinic-visit-controller"],
      }),
      clinicDeactivate: build.mutation<
        ClinicDeactivateApiResponse,
        ClinicDeactivateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/deactivate`,
          method: "POST",
        }),
        invalidatesTags: ["clinic-controller"],
      }),
      closureDayList: build.query<
        ClosureDayListApiResponse,
        ClosureDayListApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/closure-days`,
        }),
        providesTags: ["closure-day-controller"],
      }),
      closureDayAdd: build.mutation<
        ClosureDayAddApiResponse,
        ClosureDayAddApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/closure-days`,
          method: "POST",
          body: queryArg.addClosureDayRequest,
        }),
        invalidatesTags: ["closure-day-controller"],
      }),
      clinicAppointmentDailySchedule: build.query<
        ClinicAppointmentDailyScheduleApiResponse,
        ClinicAppointmentDailyScheduleApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/appointments`,
          params: {
            date: queryArg.date,
          },
        }),
        providesTags: ["clinic-appointment-controller"],
      }),
      clinicAppointmentBook: build.mutation<
        ClinicAppointmentBookApiResponse,
        ClinicAppointmentBookApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/appointments`,
          method: "POST",
          body: queryArg.bookAppointmentAtClinicRequest,
        }),
        invalidatesTags: ["clinic-appointment-controller"],
      }),
      staffSignInSignOut: build.mutation<
        StaffSignInSignOutApiResponse,
        StaffSignInSignOutApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/auth/staff/sign-out`,
          method: "POST",
          cookies: {
            phsms_refresh_token: queryArg.phsmsRefreshToken,
          },
        }),
        invalidatesTags: ["staff-sign-in-controller"],
      }),
      staffSignInSignIn: build.mutation<
        StaffSignInSignInApiResponse,
        StaffSignInSignInApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/auth/staff/sign-in`,
          method: "POST",
          body: queryArg.staffSignInRequest,
        }),
        invalidatesTags: ["staff-sign-in-controller"],
      }),
      staffSignInRefresh: build.mutation<
        StaffSignInRefreshApiResponse,
        StaffSignInRefreshApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/auth/staff/refresh`,
          method: "POST",
          cookies: {
            phsms_refresh_token: queryArg.phsmsRefreshToken,
          },
        }),
        invalidatesTags: ["staff-sign-in-controller"],
      }),
      customerSignInSignOut: build.mutation<
        CustomerSignInSignOutApiResponse,
        CustomerSignInSignOutApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/auth/customers/sign-out`,
          method: "POST",
          body: queryArg.customerSignOutRequest,
        }),
        invalidatesTags: ["customer-sign-in-controller"],
      }),
      customerSignInSignIn: build.mutation<
        CustomerSignInSignInApiResponse,
        CustomerSignInSignInApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/auth/customers/sign-in`,
          method: "POST",
          body: queryArg.customerSignInRequest,
        }),
        invalidatesTags: ["customer-sign-in-controller"],
      }),
      customerSignInRefresh: build.mutation<
        CustomerSignInRefreshApiResponse,
        CustomerSignInRefreshApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/auth/customers/refresh`,
          method: "POST",
          body: queryArg.customerRefreshRequest,
        }),
        invalidatesTags: ["customer-sign-in-controller"],
      }),
      appointmentCheckIn: build.mutation<
        AppointmentCheckInApiResponse,
        AppointmentCheckInApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/appointments/${queryArg.id}/check-in`,
          method: "POST",
          body: queryArg.checkInAppointmentRequest,
        }),
        invalidatesTags: ["appointment-controller"],
      }),
      appointmentCancel: build.mutation<
        AppointmentCancelApiResponse,
        AppointmentCancelApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/appointments/${queryArg.id}/cancel`,
          method: "POST",
          body: queryArg.cancelAppointmentRequest,
        }),
        invalidatesTags: ["appointment-controller"],
      }),
      visitInvoiceGet: build.query<
        VisitInvoiceGetApiResponse,
        VisitInvoiceGetApiArg
      >({
        query: (queryArg) => ({ url: `/api/v1/visits/${queryArg.id}/invoice` }),
        providesTags: ["visit-invoice-controller"],
      }),
      staffMemberGet: build.query<
        StaffMemberGetApiResponse,
        StaffMemberGetApiArg
      >({
        query: (queryArg) => ({ url: `/api/v1/staff/${queryArg.id}` }),
        providesTags: ["staff-member-controller"],
      }),
      currentStaffMemberGet: build.query<
        CurrentStaffMemberGetApiResponse,
        CurrentStaffMemberGetApiArg
      >({
        query: () => ({ url: `/api/v1/staff/me` }),
        providesTags: ["current-staff-member-controller"],
      }),
      reportVisits: build.query<ReportVisitsApiResponse, ReportVisitsApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/reports/visits`,
          params: {
            from: queryArg["from"],
            to: queryArg.to,
          },
        }),
        providesTags: ["report-controller"],
      }),
      reportRevenue: build.query<ReportRevenueApiResponse, ReportRevenueApiArg>(
        {
          query: (queryArg) => ({
            url: `/api/v1/reports/revenue`,
            params: {
              groupBy: queryArg.groupBy,
              from: queryArg["from"],
              to: queryArg.to,
            },
          }),
          providesTags: ["report-controller"],
        },
      ),
      reportNextDueDates: build.query<
        ReportNextDueDatesApiResponse,
        ReportNextDueDatesApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/reports/next-due-dates`,
          params: {
            to: queryArg.to,
          },
        }),
        providesTags: ["report-controller"],
      }),
      microchipFindByNumber: build.query<
        MicrochipFindByNumberApiResponse,
        MicrochipFindByNumberApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/pets`,
          params: {
            microchipNumber: queryArg.microchipNumber,
          },
        }),
        providesTags: ["microchip-controller"],
      }),
      petVisitVisitsOfPet: build.query<
        PetVisitVisitsOfPetApiResponse,
        PetVisitVisitsOfPetApiArg
      >({
        query: (queryArg) => ({ url: `/api/v1/pets/${queryArg.id}/visits` }),
        providesTags: ["pet-visit-controller"],
      }),
      vaccinationRecordOfPet: build.query<
        VaccinationRecordOfPetApiResponse,
        VaccinationRecordOfPetApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/pets/${queryArg.id}/vaccinations`,
        }),
        providesTags: ["vaccination-record-controller"],
      }),
      microchipEarlierNumbers: build.query<
        MicrochipEarlierNumbersApiResponse,
        MicrochipEarlierNumbersApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/pets/${queryArg.id}/microchip/earlier-numbers`,
        }),
        providesTags: ["microchip-controller"],
      }),
      petHealthCertificateOfPet: build.query<
        PetHealthCertificateOfPetApiResponse,
        PetHealthCertificateOfPetApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/pets/${queryArg.id}/health-certificates`,
        }),
        providesTags: ["pet-health-certificate-controller"],
      }),
      ownPetHistoryVisits: build.query<
        OwnPetHistoryVisitsApiResponse,
        OwnPetHistoryVisitsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/pets/${queryArg.id}/visits`,
        }),
        providesTags: ["own-pet-history-controller"],
      }),
      vaccinationRecordOfOwnPet: build.query<
        VaccinationRecordOfOwnPetApiResponse,
        VaccinationRecordOfOwnPetApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/pets/${queryArg.id}/vaccinations`,
        }),
        providesTags: ["vaccination-record-controller"],
      }),
      ownPetHistoryPrescriptions: build.query<
        OwnPetHistoryPrescriptionsApiResponse,
        OwnPetHistoryPrescriptionsApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/pets/${queryArg.id}/prescriptions`,
        }),
        providesTags: ["own-pet-history-controller"],
      }),
      petHealthCertificateOfOwnPet: build.query<
        PetHealthCertificateOfOwnPetApiResponse,
        PetHealthCertificateOfOwnPetApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/pets/${queryArg.id}/health-certificates`,
        }),
        providesTags: ["pet-health-certificate-controller"],
      }),
      ownInvoiceList: build.query<
        OwnInvoiceListApiResponse,
        OwnInvoiceListApiArg
      >({
        query: () => ({ url: `/api/v1/customers/me/invoices` }),
        providesTags: ["own-invoice-controller"],
      }),
      ownAppointmentUpcoming: build.query<
        OwnAppointmentUpcomingApiResponse,
        OwnAppointmentUpcomingApiArg
      >({
        query: () => ({ url: `/api/v1/customers/me/appointments/upcoming` }),
        providesTags: ["own-appointment-controller"],
      }),
      ownAppointmentPast: build.query<
        OwnAppointmentPastApiResponse,
        OwnAppointmentPastApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/appointments/past`,
          params: {
            page: queryArg.page,
          },
        }),
        providesTags: ["own-appointment-controller"],
      }),
      clinicVisitOpen: build.query<
        ClinicVisitOpenApiResponse,
        ClinicVisitOpenApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/visits/open`,
        }),
        providesTags: ["clinic-visit-controller"],
      }),
      clinicVeterinarianList: build.query<
        ClinicVeterinarianListApiResponse,
        ClinicVeterinarianListApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/veterinarians`,
        }),
        providesTags: ["clinic-veterinarian-controller"],
      }),
      vaccinationCallList: build.query<
        VaccinationCallListApiResponse,
        VaccinationCallListApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/vaccination-calls`,
        }),
        providesTags: ["vaccination-call-controller"],
      }),
      timeSlotList: build.query<TimeSlotListApiResponse, TimeSlotListApiArg>({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/time-slots`,
          params: {
            date: queryArg.date,
            serviceCategoryId: queryArg.serviceCategoryId,
          },
        }),
        providesTags: ["time-slot-controller"],
      }),
      clinicInvoiceOnDate: build.query<
        ClinicInvoiceOnDateApiResponse,
        ClinicInvoiceOnDateApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/invoices`,
          params: {
            date: queryArg.date,
          },
        }),
        providesTags: ["clinic-invoice-controller"],
      }),
      servicePerformedRemove: build.mutation<
        ServicePerformedRemoveApiResponse,
        ServicePerformedRemoveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/visits/${queryArg.id}/services/${queryArg.servicePerformedId}`,
          method: "DELETE",
        }),
        invalidatesTags: ["service-performed-controller"],
      }),
      ownDeviceUnregister: build.mutation<
        OwnDeviceUnregisterApiResponse,
        OwnDeviceUnregisterApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/customers/me/devices/${queryArg.id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["own-device-controller"],
      }),
      closureDayRemove: build.mutation<
        ClosureDayRemoveApiResponse,
        ClosureDayRemoveApiArg
      >({
        query: (queryArg) => ({
          url: `/api/v1/clinics/${queryArg.id}/closure-days/${queryArg.date}`,
          method: "DELETE",
        }),
        invalidatesTags: ["closure-day-controller"],
      }),
    }),
    overrideExisting: false,
  });
export { injectedRtkApi as generatedApi };
export type VisitRecordWeightApiResponse = /** status 200 OK */ VisitResponse;
export type VisitRecordWeightApiArg = {
  id: string;
  recordWeightRequest: RecordWeightRequest;
};
export type SurgeryEditApiResponse = /** status 200 OK */ SurgeryResponse;
export type SurgeryEditApiArg = {
  id: string;
  surgeryId: string;
  editSurgeryRequest: EditSurgeryRequest;
};
export type ServicePerformedOverridePriceApiResponse =
  /** status 200 OK */ ServicePerformedResponse;
export type ServicePerformedOverridePriceApiArg = {
  id: string;
  servicePerformedId: string;
  overridePriceRequest: OverridePriceRequest;
};
export type VisitWriteMedicalRecordApiResponse =
  /** status 200 OK */ VisitResponse;
export type VisitWriteMedicalRecordApiArg = {
  id: string;
  writeMedicalRecordRequest: WriteMedicalRecordRequest;
};
export type VaccineGetApiResponse = /** status 200 OK */ VaccineResponse;
export type VaccineGetApiArg = {
  id: string;
};
export type VaccineEditApiResponse = /** status 200 OK */ VaccineResponse;
export type VaccineEditApiArg = {
  id: string;
  editVaccineRequest: EditVaccineRequest;
};
export type ServiceGetApiResponse = /** status 200 OK */ ServiceResponse;
export type ServiceGetApiArg = {
  id: string;
};
export type ServiceEditApiResponse = /** status 200 OK */ ServiceResponse;
export type ServiceEditApiArg = {
  id: string;
  editServiceRequest: EditServiceRequest;
};
export type ServiceCategoryGetApiResponse =
  /** status 200 OK */ ServiceCategoryResponse;
export type ServiceCategoryGetApiArg = {
  id: string;
};
export type ServiceCategoryEditApiResponse =
  /** status 200 OK */ ServiceCategoryResponse;
export type ServiceCategoryEditApiArg = {
  id: string;
  editServiceCategoryRequest: EditServiceCategoryRequest;
};
export type PetGetApiResponse = /** status 200 OK */ PetResponse;
export type PetGetApiArg = {
  id: string;
};
export type PetEditApiResponse = /** status 200 OK */ PetResponse;
export type PetEditApiArg = {
  id: string;
  editPetRequest: EditPetRequest;
};
export type PetPhotoAttachApiResponse = /** status 200 OK */ PetResponse;
export type PetPhotoAttachApiArg = {
  id: string;
  attachPhotoRequest: AttachPhotoRequest;
};
export type MedicineGetApiResponse = /** status 200 OK */ MedicineResponse;
export type MedicineGetApiArg = {
  id: string;
};
export type MedicineEditApiResponse = /** status 200 OK */ MedicineResponse;
export type MedicineEditApiArg = {
  id: string;
  editMedicineRequest: EditMedicineRequest;
};
export type InvoiceEditApiResponse = /** status 200 OK */ InvoiceResponse;
export type InvoiceEditApiArg = {
  id: string;
  editInvoiceRequest: EditInvoiceRequest;
};
export type InvoiceDeleteApiResponse = unknown;
export type InvoiceDeleteApiArg = {
  id: string;
};
export type CustomerGetApiResponse = /** status 200 OK */ CustomerResponse;
export type CustomerGetApiArg = {
  id: string;
};
export type CustomerEditDetailsApiResponse =
  /** status 200 OK */ CustomerResponse;
export type CustomerEditDetailsApiArg = {
  id: string;
  editCustomerDetailsRequest: EditCustomerDetailsRequest;
};
export type CurrentCustomerGetApiResponse =
  /** status 200 OK */ CustomerResponse;
export type CurrentCustomerGetApiArg = void;
export type CurrentCustomerEditDetailsApiResponse =
  /** status 200 OK */ CustomerResponse;
export type CurrentCustomerEditDetailsApiArg = {
  editCustomerDetailsRequest: EditCustomerDetailsRequest;
};
export type ClinicGetApiResponse = /** status 200 OK */ ClinicResponse;
export type ClinicGetApiArg = {
  id: string;
};
export type ClinicEditApiResponse = /** status 200 OK */ ClinicResponse;
export type ClinicEditApiArg = {
  id: string;
  editClinicRequest: EditClinicRequest;
};
export type SlotCapacityGetApiResponse =
  /** status 200 OK */ SlotCapacitiesResponse;
export type SlotCapacityGetApiArg = {
  id: string;
};
export type SlotCapacitySetApiResponse =
  /** status 200 OK */ SlotCapacitiesResponse;
export type SlotCapacitySetApiArg = {
  id: string;
  setSlotCapacitiesRequest: SetSlotCapacitiesRequest;
};
export type OpeningHoursGetApiResponse =
  /** status 200 OK */ OpeningHoursResponse;
export type OpeningHoursGetApiArg = {
  id: string;
};
export type OpeningHoursSetApiResponse =
  /** status 200 OK */ OpeningHoursResponse;
export type OpeningHoursSetApiArg = {
  id: string;
  setOpeningHoursRequest: SetOpeningHoursRequest;
};
export type AutomaticBillingOfMicrochipImplantsApiResponse =
  /** status 200 OK */ AutomaticBillingResponse;
export type AutomaticBillingOfMicrochipImplantsApiArg = void;
export type AutomaticBillingChooseForMicrochipImplantsApiResponse =
  /** status 200 OK */ AutomaticBillingResponse;
export type AutomaticBillingChooseForMicrochipImplantsApiArg = {
  chooseBilledServiceRequest: ChooseBilledServiceRequest;
};
export type AutomaticBillingOfHealthCertificatesApiResponse =
  /** status 200 OK */ AutomaticBillingResponse;
export type AutomaticBillingOfHealthCertificatesApiArg = void;
export type AutomaticBillingChooseForHealthCertificatesApiResponse =
  /** status 200 OK */ AutomaticBillingResponse;
export type AutomaticBillingChooseForHealthCertificatesApiArg = {
  chooseBilledServiceRequest: ChooseBilledServiceRequest;
};
export type VaccinationVaccinateApiResponse =
  /** status 201 Created */ VaccinationResponse;
export type VaccinationVaccinateApiArg = {
  id: string;
  vaccinateRequest: VaccinateRequest;
};
export type SurgeryStartApiResponse = /** status 201 Created */ SurgeryResponse;
export type SurgeryStartApiArg = {
  id: string;
};
export type SurgeryFinishApiResponse = /** status 200 OK */ SurgeryResponse;
export type SurgeryFinishApiArg = {
  id: string;
  surgeryId: string;
  finishSurgeryRequest: FinishSurgeryRequest;
};
export type ServicePerformedListApiResponse =
  /** status 200 OK */ ServicePerformedResponse[];
export type ServicePerformedListApiArg = {
  id: string;
};
export type ServicePerformedAddApiResponse =
  /** status 201 Created */ ServicePerformedResponse;
export type ServicePerformedAddApiArg = {
  id: string;
  addServiceRequest: AddServiceRequest;
};
export type PrescriptionListApiResponse =
  /** status 200 OK */ PrescribedMedicineResponse[];
export type PrescriptionListApiArg = {
  id: string;
};
export type PrescriptionPrescribeApiResponse =
  /** status 201 Created */ PrescribedMedicineResponse;
export type PrescriptionPrescribeApiArg = {
  id: string;
  prescribeRequest: PrescribeRequest;
};
export type MicrochipImplantImplantApiResponse =
  /** status 201 Created */ MicrochipImplantResponse;
export type MicrochipImplantImplantApiArg = {
  id: string;
  implantMicrochipRequest: ImplantMicrochipRequest;
};
export type HealthCertificateIssueApiResponse =
  /** status 201 Created */ StaffHealthCertificateResponse;
export type HealthCertificateIssueApiArg = {
  id: string;
  issueHealthCertificateRequest: IssueHealthCertificateRequest;
};
export type HealthCertificateRevokeApiResponse =
  /** status 200 OK */ StaffHealthCertificateResponse;
export type HealthCertificateRevokeApiArg = {
  id: string;
  healthCertificateId: string;
  revokeHealthCertificateRequest: RevokeHealthCertificateRequest;
};
export type VisitGoOnWithoutAnesthesiaConsentApiResponse =
  /** status 200 OK */ VisitResponse;
export type VisitGoOnWithoutAnesthesiaConsentApiArg = {
  id: string;
  goOnWithoutAnesthesiaConsentRequest: GoOnWithoutAnesthesiaConsentRequest;
};
export type VisitCompleteApiResponse = /** status 200 OK */ VisitResponse;
export type VisitCompleteApiArg = {
  id: string;
};
export type AnesthesiaConsentListApiResponse =
  /** status 200 OK */ AnesthesiaConsentResponse[];
export type AnesthesiaConsentListApiArg = {
  id: string;
};
export type AnesthesiaConsentRecordApiResponse =
  /** status 201 Created */ AnesthesiaConsentResponse;
export type AnesthesiaConsentRecordApiArg = {
  id: string;
  recordAnesthesiaConsentRequest: RecordAnesthesiaConsentRequest;
};
export type AnesthesiaConsentStartPhotoUploadApiResponse =
  /** status 200 OK */ PhotoUploadResponse;
export type AnesthesiaConsentStartPhotoUploadApiArg = {
  id: string;
  startPhotoUploadRequest: StartPhotoUploadRequest;
};
export type VisitAddAddendumApiResponse =
  /** status 201 Created */ VisitResponse;
export type VisitAddAddendumApiArg = {
  id: string;
  addAddendumRequest: AddAddendumRequest;
};
export type VaccineListApiResponse = /** status 200 OK */ VaccineResponse[];
export type VaccineListApiArg = void;
export type VaccineCreateApiResponse = /** status 200 OK */ VaccineResponse;
export type VaccineCreateApiArg = {
  createVaccineRequest: CreateVaccineRequest;
};
export type VaccineDeactivateApiResponse = /** status 200 OK */ VaccineResponse;
export type VaccineDeactivateApiArg = {
  id: string;
};
export type StaffMemberListApiResponse =
  /** status 200 OK */ StaffMemberResponse[];
export type StaffMemberListApiArg = void;
export type StaffMemberCreateApiResponse =
  /** status 200 OK */ StaffMemberResponse;
export type StaffMemberCreateApiArg = {
  createStaffMemberRequest: CreateStaffMemberRequest;
};
export type StaffMemberResetPasswordApiResponse = unknown;
export type StaffMemberResetPasswordApiArg = {
  id: string;
  resetStaffPasswordRequest: ResetStaffPasswordRequest;
};
export type StaffMemberMoveApiResponse =
  /** status 200 OK */ StaffMemberResponse;
export type StaffMemberMoveApiArg = {
  id: string;
  moveStaffMemberRequest: MoveStaffMemberRequest;
};
export type StaffMemberDeactivateApiResponse =
  /** status 200 OK */ StaffMemberResponse;
export type StaffMemberDeactivateApiArg = {
  id: string;
};
export type ServiceListApiResponse = /** status 200 OK */ ServiceResponse[];
export type ServiceListApiArg = void;
export type ServiceCreateApiResponse = /** status 200 OK */ ServiceResponse;
export type ServiceCreateApiArg = {
  createServiceRequest: CreateServiceRequest;
};
export type ServiceDeactivateApiResponse = /** status 200 OK */ ServiceResponse;
export type ServiceDeactivateApiArg = {
  id: string;
};
export type ServiceCategoryListApiResponse =
  /** status 200 OK */ ServiceCategoryResponse[];
export type ServiceCategoryListApiArg = void;
export type ServiceCategoryCreateApiResponse =
  /** status 200 OK */ ServiceCategoryResponse;
export type ServiceCategoryCreateApiArg = {
  createServiceCategoryRequest: CreateServiceCategoryRequest;
};
export type ServiceCategoryDeactivateApiResponse =
  /** status 200 OK */ ServiceCategoryResponse;
export type ServiceCategoryDeactivateApiArg = {
  id: string;
};
export type PetPhotoStartUploadApiResponse =
  /** status 200 OK */ PhotoUploadResponse;
export type PetPhotoStartUploadApiArg = {
  id: string;
  startPhotoUploadRequest: StartPhotoUploadRequest;
};
export type MicrochipRecordApiResponse = /** status 201 Created */ PetResponse;
export type MicrochipRecordApiArg = {
  id: string;
  recordMicrochipRequest: RecordMicrochipRequest;
};
export type MicrochipCorrectNumberApiResponse =
  /** status 200 OK */ PetResponse;
export type MicrochipCorrectNumberApiArg = {
  id: string;
  correctMicrochipNumberRequest: CorrectMicrochipNumberRequest;
};
export type PetMarkNoLongerOwnedApiResponse = /** status 200 OK */ PetResponse;
export type PetMarkNoLongerOwnedApiArg = {
  id: string;
};
export type PetMarkDeceasedApiResponse = /** status 200 OK */ PetResponse;
export type PetMarkDeceasedApiArg = {
  id: string;
};
export type PayOsWebhookReceiveApiResponse = unknown;
export type PayOsWebhookReceiveApiArg = {
  payOsWebhookRequest: PayOsWebhookRequest;
};
export type MedicineListApiResponse = /** status 200 OK */ MedicineResponse[];
export type MedicineListApiArg = void;
export type MedicineCreateApiResponse = /** status 200 OK */ MedicineResponse;
export type MedicineCreateApiArg = {
  createMedicineRequest: CreateMedicineRequest;
};
export type MedicineDeactivateApiResponse =
  /** status 200 OK */ MedicineResponse;
export type MedicineDeactivateApiArg = {
  id: string;
};
export type InvoiceRefundApiResponse =
  /** status 201 Created */ InvoiceResponse;
export type InvoiceRefundApiArg = {
  id: string;
  refundRequest: RefundRequest;
};
export type InvoiceRequestPaymentLinkApiResponse =
  /** status 201 Created */ PaymentLinkResponse;
export type InvoiceRequestPaymentLinkApiArg = {
  id: string;
};
export type InvoicePayInCashApiResponse =
  /** status 201 Created */ InvoiceResponse;
export type InvoicePayInCashApiArg = {
  id: string;
  payInCashRequest: PayInCashRequest;
};
export type CustomerFindByPhoneNumberApiResponse =
  /** status 200 OK */ CustomerResponse[];
export type CustomerFindByPhoneNumberApiArg = {
  phoneNumber: string;
};
export type CustomerCreateApiResponse = /** status 200 OK */ CustomerResponse;
export type CustomerCreateApiArg = {
  createCustomerRequest: CreateCustomerRequest;
};
export type CustomerChangePhoneNumberApiResponse =
  /** status 200 OK */ CustomerResponse;
export type CustomerChangePhoneNumberApiArg = {
  id: string;
  changePhoneNumberRequest: ChangePhoneNumberRequest;
};
export type CustomerPetListApiResponse = /** status 200 OK */ PetResponse[];
export type CustomerPetListApiArg = {
  customerId: string;
};
export type CustomerPetAddApiResponse = /** status 200 OK */ PetResponse;
export type CustomerPetAddApiArg = {
  customerId: string;
  petRequest: PetRequest;
};
export type OwnPetListApiResponse = /** status 200 OK */ PetResponse[];
export type OwnPetListApiArg = void;
export type OwnPetAddApiResponse = /** status 200 OK */ PetResponse;
export type OwnPetAddApiArg = {
  petRequest: PetRequest;
};
export type OwnInvoiceRequestPaymentLinkApiResponse =
  /** status 201 Created */ PaymentLinkResponse;
export type OwnInvoiceRequestPaymentLinkApiArg = {
  id: string;
};
export type OwnDeviceRegisterApiResponse =
  /** status 201 Created */ DeviceResponse;
export type OwnDeviceRegisterApiArg = {
  registerDeviceRequest: RegisterDeviceRequest;
};
export type OwnAppointmentBookApiResponse =
  /** status 201 Created */ AppointmentResponse;
export type OwnAppointmentBookApiArg = {
  bookAppointmentRequest: BookAppointmentRequest;
};
export type OwnAppointmentCancelApiResponse =
  /** status 200 OK */ AppointmentResponse;
export type OwnAppointmentCancelApiArg = {
  id: string;
};
export type ClinicListApiResponse = /** status 200 OK */ ClinicResponse[];
export type ClinicListApiArg = void;
export type ClinicCreateApiResponse = /** status 200 OK */ ClinicResponse;
export type ClinicCreateApiArg = {
  createClinicRequest: CreateClinicRequest;
};
export type ClinicVisitOnDateApiResponse = /** status 200 OK */ VisitResponse[];
export type ClinicVisitOnDateApiArg = {
  id: string;
  date: string;
};
export type ClinicVisitStartApiResponse =
  /** status 201 Created */ VisitResponse;
export type ClinicVisitStartApiArg = {
  id: string;
  startVisitRequest: StartVisitRequest;
};
export type ClinicDeactivateApiResponse = /** status 200 OK */ ClinicResponse;
export type ClinicDeactivateApiArg = {
  id: string;
};
export type ClosureDayListApiResponse =
  /** status 200 OK */ ClosureDayResponse[];
export type ClosureDayListApiArg = {
  id: string;
};
export type ClosureDayAddApiResponse = /** status 200 OK */ ClosureDayResponse;
export type ClosureDayAddApiArg = {
  id: string;
  addClosureDayRequest: AddClosureDayRequest;
};
export type ClinicAppointmentDailyScheduleApiResponse =
  /** status 200 OK */ TimeSlotAppointmentsResponse[];
export type ClinicAppointmentDailyScheduleApiArg = {
  id: string;
  date: string;
};
export type ClinicAppointmentBookApiResponse =
  /** status 201 Created */ ClinicAppointmentResponse;
export type ClinicAppointmentBookApiArg = {
  id: string;
  bookAppointmentAtClinicRequest: BookAppointmentAtClinicRequest;
};
export type StaffSignInSignOutApiResponse = unknown;
export type StaffSignInSignOutApiArg = {
  phsmsRefreshToken?: string;
};
export type StaffSignInSignInApiResponse =
  /** status 200 OK */ AccessTokenResponse;
export type StaffSignInSignInApiArg = {
  staffSignInRequest: StaffSignInRequest;
};
export type StaffSignInRefreshApiResponse =
  /** status 200 OK */ AccessTokenResponse;
export type StaffSignInRefreshApiArg = {
  phsmsRefreshToken?: string;
};
export type CustomerSignInSignOutApiResponse = unknown;
export type CustomerSignInSignOutApiArg = {
  customerSignOutRequest: CustomerSignOutRequest;
};
export type CustomerSignInSignInApiResponse =
  /** status 200 OK */ CustomerTokenResponse;
export type CustomerSignInSignInApiArg = {
  customerSignInRequest: CustomerSignInRequest;
};
export type CustomerSignInRefreshApiResponse =
  /** status 200 OK */ CustomerTokenResponse;
export type CustomerSignInRefreshApiArg = {
  customerRefreshRequest: CustomerRefreshRequest;
};
export type AppointmentCheckInApiResponse =
  /** status 200 OK */ CheckedInAppointmentResponse;
export type AppointmentCheckInApiArg = {
  id: string;
  checkInAppointmentRequest: CheckInAppointmentRequest;
};
export type AppointmentCancelApiResponse =
  /** status 200 OK */ ClinicAppointmentResponse;
export type AppointmentCancelApiArg = {
  id: string;
  cancelAppointmentRequest: CancelAppointmentRequest;
};
export type VisitInvoiceGetApiResponse = /** status 200 OK */ InvoiceResponse;
export type VisitInvoiceGetApiArg = {
  id: string;
};
export type StaffMemberGetApiResponse =
  /** status 200 OK */ StaffMemberResponse;
export type StaffMemberGetApiArg = {
  id: string;
};
export type CurrentStaffMemberGetApiResponse =
  /** status 200 OK */ StaffMemberResponse;
export type CurrentStaffMemberGetApiArg = void;
export type ReportVisitsApiResponse = /** status 200 OK */ VisitCountResponse[];
export type ReportVisitsApiArg = {
  from: string;
  to: string;
};
export type ReportRevenueApiResponse = /** status 200 OK */ RevenueResponse[];
export type ReportRevenueApiArg = {
  groupBy: "DAY" | "MONTH";
  from: string;
  to: string;
};
export type ReportNextDueDatesApiResponse =
  /** status 200 OK */ NextDueDateResponse[];
export type ReportNextDueDatesApiArg = {
  to: string;
};
export type MicrochipFindByNumberApiResponse =
  /** status 200 OK */ PetResponse[];
export type MicrochipFindByNumberApiArg = {
  microchipNumber: string;
};
export type PetVisitVisitsOfPetApiResponse =
  /** status 200 OK */ VisitResponse[];
export type PetVisitVisitsOfPetApiArg = {
  id: string;
};
export type VaccinationRecordOfPetApiResponse =
  /** status 200 OK */ VaccinationResponse[];
export type VaccinationRecordOfPetApiArg = {
  id: string;
};
export type MicrochipEarlierNumbersApiResponse =
  /** status 200 OK */ EarlierMicrochipNumberResponse[];
export type MicrochipEarlierNumbersApiArg = {
  id: string;
};
export type PetHealthCertificateOfPetApiResponse =
  /** status 200 OK */ StaffHealthCertificateResponse[];
export type PetHealthCertificateOfPetApiArg = {
  id: string;
};
export type OwnPetHistoryVisitsApiResponse =
  /** status 200 OK */ PastVisitResponse[];
export type OwnPetHistoryVisitsApiArg = {
  id: string;
};
export type VaccinationRecordOfOwnPetApiResponse =
  /** status 200 OK */ VaccinationResponse[];
export type VaccinationRecordOfOwnPetApiArg = {
  id: string;
};
export type OwnPetHistoryPrescriptionsApiResponse =
  /** status 200 OK */ PrescriptionResponse[];
export type OwnPetHistoryPrescriptionsApiArg = {
  id: string;
};
export type PetHealthCertificateOfOwnPetApiResponse =
  /** status 200 OK */ HealthCertificateResponse[];
export type PetHealthCertificateOfOwnPetApiArg = {
  id: string;
};
export type OwnInvoiceListApiResponse =
  /** status 200 OK */ OwnInvoiceResponse[];
export type OwnInvoiceListApiArg = void;
export type OwnAppointmentUpcomingApiResponse =
  /** status 200 OK */ AppointmentResponse[];
export type OwnAppointmentUpcomingApiArg = void;
export type OwnAppointmentPastApiResponse =
  /** status 200 OK */ PastAppointmentsResponse;
export type OwnAppointmentPastApiArg = {
  page?: number;
};
export type ClinicVisitOpenApiResponse = /** status 200 OK */ VisitResponse[];
export type ClinicVisitOpenApiArg = {
  id: string;
};
export type ClinicVeterinarianListApiResponse =
  /** status 200 OK */ VeterinarianResponse[];
export type ClinicVeterinarianListApiArg = {
  id: string;
};
export type VaccinationCallListApiResponse =
  /** status 200 OK */ VaccinationCallResponse[];
export type VaccinationCallListApiArg = {
  id: string;
};
export type TimeSlotListApiResponse = /** status 200 OK */ TimeSlotResponse[];
export type TimeSlotListApiArg = {
  id: string;
  date: string;
  serviceCategoryId: string;
};
export type ClinicInvoiceOnDateApiResponse =
  /** status 200 OK */ InvoiceResponse[];
export type ClinicInvoiceOnDateApiArg = {
  id: string;
  date: string;
};
export type ServicePerformedRemoveApiResponse =
  /** status 200 OK */ RemovedServiceResponse;
export type ServicePerformedRemoveApiArg = {
  id: string;
  servicePerformedId: string;
};
export type OwnDeviceUnregisterApiResponse = unknown;
export type OwnDeviceUnregisterApiArg = {
  id: string;
};
export type ClosureDayRemoveApiResponse = unknown;
export type ClosureDayRemoveApiArg = {
  id: string;
  date: string;
};
export type MedicineItem = {
  medicineId: string;
  medicineName: string;
  dosage: string;
  quantity: number;
};
export type AddendumResponse = {
  authorId: string;
  authorUsername: string;
  text: string;
  addedAt: string;
};
export type MedicalRecordResponse = {
  symptoms: string | null;
  diagnosis: string | null;
  treatmentPlan: string | null;
  internalNote: string | null;
  prescription: MedicineItem[];
  addenda: AddendumResponse[];
};
export type SurgeryResponse = {
  id: string;
  visitId: string;
  surgeonId: string;
  surgeonUsername: string;
  startedAt: string;
  finishedAt: string | null;
  anesthetic: string | null;
  description: string | null;
  aftercare: string | null;
  writtenBy: string | null;
  writtenByUsername: string | null;
  version: number;
};
export type WithoutAnesthesiaConsentResponse = {
  decidedBy: string;
  decidedByUsername: string;
  decidedAt: string;
  reason: string;
};
export type VisitResponse = {
  id: string;
  state: "OPEN" | "COMPLETED";
  emergency: boolean;
  appointmentId: string | null;
  clinicId: string;
  clinicName: string;
  customerId: string;
  customerName: string | null;
  petId: string;
  petName: string;
  veterinarianId: string;
  veterinarianUsername: string;
  weightKg: number | null;
  startedAt: string;
  completedAt: string | null;
  medicalRecord: MedicalRecordResponse;
  surgeries: SurgeryResponse[];
  withoutAnesthesiaConsent: WithoutAnesthesiaConsentResponse | null;
  version: number;
};
export type RecordWeightRequest = {
  weightKg: number;
  version: number;
};
export type EditSurgeryRequest = {
  anesthetic?: string | null;
  description: string;
  aftercare?: string | null;
  version: number;
};
export type ServicePerformedResponse = {
  id: string;
  visitId: string;
  serviceId: string;
  serviceName: string;
  listPrice: number;
  price: number;
  priceOverrideReason: string | null;
  addedByHand: boolean;
  addedAt: string;
  version: number;
};
export type OverridePriceRequest = {
  price: number;
  reason: string;
  version: number;
};
export type WriteMedicalRecordRequest = {
  symptoms?: string | null;
  diagnosis?: string | null;
  treatmentPlan?: string | null;
  internalNote?: string | null;
  version: number;
};
export type VaccineResponse = {
  id: string;
  name: string;
  species: "DOG" | "CAT";
  nextDoseIntervalDays: number;
  serviceId: string;
  active: boolean;
  version: number;
};
export type EditVaccineRequest = {
  name: string;
  nextDoseIntervalDays: number;
  serviceId: string;
  version: number;
};
export type WeightTierResponse = {
  minWeightKg: number;
  maxWeightKg: number | null;
  price: number;
};
export type ServiceResponse = {
  id: string;
  serviceCategoryId: string;
  name: string;
  price: number | null;
  weightTiers: WeightTierResponse[];
  requiresAnesthesia: boolean;
  active: boolean;
  version: number;
};
export type WeightTierRequest = {
  minWeightKg: number;
  maxWeightKg?: number | null;
  price: number;
};
export type EditServiceRequest = {
  serviceCategoryId: string;
  name: string;
  price?: number | null;
  weightTiers?: WeightTierRequest[] | null;
  requiresAnesthesia: boolean;
  version: number;
};
export type ServiceCategoryResponse = {
  id: string;
  name: string;
  bookedByStaffOnly: boolean;
  active: boolean;
  version: number;
};
export type EditServiceCategoryRequest = {
  name: string;
  bookedByStaffOnly: boolean;
  version: number;
};
export type MicrochipResponse = {
  number: string;
  implantedOn: string | null;
  visitId: string | null;
  clinicId: string | null;
  clinicName: string | null;
};
export type PetResponse = {
  id: string;
  customerId: string;
  name: string;
  species: "DOG" | "CAT";
  breed: string | null;
  sex: ("MALE" | "FEMALE" | null) | ("MALE" | "FEMALE" | null);
  dateOfBirth: string | null;
  status: "ACTIVE" | "DECEASED" | "NO_LONGER_OWNED";
  photoUrl: string | null;
  microchip: MicrochipResponse | null;
  version: number;
};
export type EditPetRequest = {
  name: string;
  species: string;
  breed?: string | null;
  sex?: ("MALE" | "FEMALE" | null) | ("MALE" | "FEMALE" | null);
  dateOfBirth?: string | null;
  version: number;
};
export type AttachPhotoRequest = {
  photoId: string;
  version: number;
};
export type MedicineResponse = {
  id: string;
  name: string;
  price: number;
  active: boolean;
  version: number;
};
export type EditMedicineRequest = {
  name: string;
  price: number;
  version: number;
};
export type InvoiceLineResponse = {
  id: string;
  kind: "SERVICE" | "MEDICINE";
  name: string;
  priceOverrideReason: string | null;
  quantity: number;
  unitPrice: number;
  amount: number;
};
export type ManualDiscountResponse = {
  amount: number;
  reason: string;
};
export type RefundResponse = {
  reason: string;
  method: "CASH" | "BANK_TRANSFER";
  refundedAt: string;
};
export type InvoiceResponse = {
  id: string;
  visitId: string;
  clinicId: string;
  clinicName: string;
  customerId: string;
  customerName: string | null;
  petId: string;
  petName: string;
  state: "UNPAID" | "PAID" | "REFUNDED";
  lines: InvoiceLineResponse[];
  subtotal: number;
  manualDiscount: ManualDiscountResponse | null;
  total: number;
  issuedAt: string;
  paymentMethod:
    ("CASH" | "BANK_TRANSFER" | null) | ("CASH" | "BANK_TRANSFER" | null);
  paidAt: string | null;
  refund: RefundResponse | null;
  version: number;
};
export type InvoiceLineRequest = {
  id: string;
  quantity: number;
};
export type Discount = {
  amount: number;
  reason: string;
};
export type EditInvoiceRequest = {
  lines: InvoiceLineRequest[];
  manualDiscount?: Discount | null;
  version: number;
};
export type CustomerResponse = {
  id: string;
  name: string | null;
  phoneNumber: string;
  email: string | null;
  address: string | null;
  hasCustomerAccount: boolean;
  version: number;
};
export type EditCustomerDetailsRequest = {
  name: string;
  email?: string | null;
  address?: string | null;
  version: number;
};
export type ClinicResponse = {
  id: string;
  name: string;
  address: string;
  phone: string;
  active: boolean;
  version: number;
};
export type EditClinicRequest = {
  name: string;
  address: string;
  phone: string;
  version: number;
};
export type ServiceCategoryCapacity = {
  serviceCategoryId: string;
  capacity: number;
};
export type SlotCapacitiesResponse = {
  clinicId: string;
  slotCapacities: ServiceCategoryCapacity[];
  version: number;
};
export type SetSlotCapacitiesRequest = {
  slotCapacities: ServiceCategoryCapacity[];
  version: number;
};
export type OpeningHoursDay = {
  dayOfWeek:
    | "MONDAY"
    | "TUESDAY"
    | "WEDNESDAY"
    | "THURSDAY"
    | "FRIDAY"
    | "SATURDAY"
    | "SUNDAY";
  opensAt: string;
  closesAt: string;
};
export type OpeningHoursResponse = {
  clinicId: string;
  days: OpeningHoursDay[];
  version: number;
};
export type SetOpeningHoursRequest = {
  days: OpeningHoursDay[];
  version: number;
};
export type AutomaticBillingResponse = {
  serviceId: string | null;
  version: number;
};
export type ChooseBilledServiceRequest = {
  serviceId?: string | null;
  version: number;
};
export type VaccinationResponse = {
  id: string;
  visitId: string;
  clinicId: string;
  clinicName: string;
  vaccineId: string;
  vaccineName: string;
  vaccinatedAt: string;
  nextDueDate: string;
  superseded: boolean;
};
export type VaccinateRequest = {
  vaccineId: string;
  nextDueDate?: string | null;
};
export type FinishSurgeryRequest = {
  anesthetic?: string | null;
  description: string;
  aftercare?: string | null;
};
export type AddServiceRequest = {
  serviceId: string;
};
export type PrescribedMedicineResponse = {
  id: string;
  visitId: string;
  medicineId: string;
  medicineName: string;
  dosage: string;
  quantity: number;
  unitPrice: number;
  prescribedAt: string;
};
export type PrescribeRequest = {
  medicineId: string;
  dosage: string;
  quantity: number;
};
export type MicrochipImplantResponse = {
  visitId: string;
  petId: string;
  number: string;
  implantedOn: string;
};
export type ImplantMicrochipRequest = {
  number: string;
  replacementReason?: string | null;
};
export type CertifiedVaccinationResponse = {
  vaccineName: string;
  vaccinatedOn: string;
  nextDueDate: string;
};
export type StaffHealthCertificateResponse = {
  id: string;
  number: string;
  visitId: string;
  servicePerformedId: string;
  petId: string;
  petName: string;
  species: "DOG" | "CAT";
  breed: string | null;
  sex: ("MALE" | "FEMALE" | null) | ("MALE" | "FEMALE" | null);
  dateOfBirth: string | null;
  microchipNumber: string | null;
  weightKg: number;
  customerName: string;
  customerPhoneNumber: string;
  customerAddress: string | null;
  vaccinations: CertifiedVaccinationResponse[];
  findings: string;
  destinationCountry: string | null;
  issuedOn: string;
  expiryDate: string;
  veterinarianId: string;
  veterinarianUsername: string;
  clinicId: string;
  clinicName: string;
  clinicAddress: string;
  clinicPhone: string;
  revokedOn: string | null;
  revocationReason: string | null;
  revokedBy: string | null;
  revokedByUsername: string | null;
};
export type IssueHealthCertificateRequest = {
  findings: string;
  destinationCountry?: string | null;
  expiryDate: string;
};
export type RevokeHealthCertificateRequest = {
  reason: string;
};
export type GoOnWithoutAnesthesiaConsentRequest = {
  reason: string;
};
export type AnesthesiaConsentResponse = {
  id: string;
  visitId: string;
  signerName: string;
  signedAt: string;
  photoUrl: string;
  recordedBy: string;
  recordedByUsername: string;
  recordedAt: string;
  replacedAt: string | null;
};
export type RecordAnesthesiaConsentRequest = {
  signerName: string;
  signedAt: string;
  photoId: string;
};
export type PhotoUploadResponse = {
  photoId: string;
  uploadUrl: string;
};
export type StartPhotoUploadRequest = {
  contentType: string;
  sizeBytes: number;
};
export type AddAddendumRequest = {
  text: string;
};
export type CreateVaccineRequest = {
  name: string;
  species: string;
  nextDoseIntervalDays: number;
  serviceId: string;
};
export type StaffMemberResponse = {
  id: string;
  username: string;
  role: "ADMIN" | "VETERINARIAN" | "CUSTOMER_SERVICE_STAFF" | "CUSTOMER";
  clinicId: string | null;
  active: boolean;
  version: number;
};
export type CreateStaffMemberRequest = {
  username: string;
  password: string;
  role: "ADMIN" | "VETERINARIAN" | "CUSTOMER_SERVICE_STAFF" | "CUSTOMER";
  clinicId: string;
};
export type ResetStaffPasswordRequest = {
  password: string;
};
export type MoveStaffMemberRequest = {
  clinicId: string;
  version: number;
};
export type CreateServiceRequest = {
  serviceCategoryId: string;
  name: string;
  price?: number | null;
  weightTiers?: WeightTierRequest[] | null;
  requiresAnesthesia?: boolean | null;
};
export type CreateServiceCategoryRequest = {
  name: string;
  bookedByStaffOnly?: boolean | null;
};
export type RecordMicrochipRequest = {
  number: string;
  implantedOn?: string | null;
};
export type CorrectMicrochipNumberRequest = {
  number: string;
  reason: string;
  version: number;
};
export type PayOsWebhookRequest = {
  data: {
    [key: string]: any;
  };
  signature: string;
};
export type CreateMedicineRequest = {
  name: string;
  price: number;
};
export type RefundRequest = {
  reason: string;
  method: "CASH" | "BANK_TRANSFER";
};
export type PaymentLinkResponse = {
  amount: number;
  qrCode: string;
  checkoutUrl: string;
};
export type PayInCashRequest = {
  amount: number;
};
export type CreateCustomerRequest = {
  name: string;
  phoneNumber: string;
};
export type ChangePhoneNumberRequest = {
  phoneNumber: string;
  version: number;
};
export type PetRequest = {
  name: string;
  species: string;
  breed?: string | null;
  sex?: ("MALE" | "FEMALE" | null) | ("MALE" | "FEMALE" | null);
  dateOfBirth?: string | null;
};
export type DeviceResponse = {
  id: string;
  language: "VIETNAMESE" | "ENGLISH";
};
export type RegisterDeviceRequest = {
  pushToken: string;
  language: "VIETNAMESE" | "ENGLISH";
};
export type AppointmentResponse = {
  id: string;
  state: "BOOKED" | "CHECKED_IN" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  startsAt: string;
  petId: string;
  petName: string;
  clinicId: string;
  clinicName: string;
  serviceCategoryId: string;
  serviceCategoryName: string;
  note: string | null;
};
export type BookAppointmentRequest = {
  petId: string;
  clinicId: string;
  serviceCategoryId: string;
  startsAt: string;
  note?: string | null;
};
export type CreateClinicRequest = {
  name: string;
  address: string;
  phone: string;
};
export type StartVisitRequest = {
  petId: string;
  veterinarianId: string;
  emergency: boolean;
};
export type ClosureDayResponse = {
  clinicId: string;
  date: string;
};
export type AddClosureDayRequest = {
  date: string;
};
export type ClinicAppointmentResponse = {
  id: string;
  state: "BOOKED" | "CHECKED_IN" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  startsAt: string;
  customerId: string;
  customerName: string | null;
  petId: string;
  petName: string;
  serviceCategoryId: string;
  serviceCategoryName: string;
  note: string | null;
  cancellationReason: string | null;
};
export type TimeSlotAppointmentsResponse = {
  startsAt: string;
  appointments: ClinicAppointmentResponse[];
};
export type BookAppointmentAtClinicRequest = {
  petId: string;
  serviceCategoryId: string;
  startsAt: string;
  note?: string | null;
};
export type AccessTokenResponse = {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
};
export type StaffSignInRequest = {
  username: string;
  password: string;
};
export type CustomerSignOutRequest = {
  refreshToken?: string | null;
};
export type CustomerTokenResponse = {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  refreshToken: string;
};
export type CustomerSignInRequest = {
  idToken: string;
};
export type CustomerRefreshRequest = {
  refreshToken?: string | null;
};
export type CheckedInAppointmentResponse = {
  visitId: string;
  appointment: ClinicAppointmentResponse;
};
export type CheckInAppointmentRequest = {
  veterinarianId: string;
};
export type CancelAppointmentRequest = {
  reason: string;
};
export type VisitCountResponse = {
  clinicId: string;
  clinicName: string;
  serviceCategoryId: string | null;
  serviceCategoryName: string | null;
  visits: number;
};
export type RevenueResponse = {
  clinicId: string;
  clinicName: string;
  startsOn: string;
  paymentMethod: string;
  revenue: number;
};
export type NextDueDateResponse = {
  nextDueDate: string;
  vaccineId: string;
  vaccineName: string;
  petId: string;
  petName: string;
  customerId: string;
  customerName: string | null;
  phoneNumber: string;
  clinicId: string;
  clinicName: string;
};
export type EarlierMicrochipNumberResponse = {
  number: string;
  replacedBy: string;
  replacedByUsername: string;
  replacedAt: string;
  reason: string;
};
export type PerformedService = {
  serviceId: string;
  serviceName: string;
};
export type Aftercare = {
  surgeryId: string;
  surgeryStartedAt: string;
  text: string;
};
export type PastVisitResponse = {
  id: string;
  clinicId: string;
  clinicName: string;
  startedAt: string;
  completedAt: string;
  diagnosis: string | null;
  services: PerformedService[];
  aftercare: Aftercare[];
};
export type PrescriptionResponse = {
  visitId: string;
  clinicId: string;
  clinicName: string;
  visitStartedAt: string;
  medicines: MedicineItem[];
};
export type HealthCertificateResponse = {
  id: string;
  number: string;
  visitId: string;
  servicePerformedId: string;
  petId: string;
  petName: string;
  species: "DOG" | "CAT";
  breed: string | null;
  sex: ("MALE" | "FEMALE" | null) | ("MALE" | "FEMALE" | null);
  dateOfBirth: string | null;
  microchipNumber: string | null;
  weightKg: number;
  customerName: string;
  customerPhoneNumber: string;
  customerAddress: string | null;
  vaccinations: CertifiedVaccinationResponse[];
  findings: string;
  destinationCountry: string | null;
  issuedOn: string;
  expiryDate: string;
  veterinarianId: string;
  veterinarianUsername: string;
  clinicId: string;
  clinicName: string;
  clinicAddress: string;
  clinicPhone: string;
  revokedOn: string | null;
};
export type OwnInvoiceLineResponse = {
  kind: "SERVICE" | "MEDICINE";
  name: string;
  quantity: number;
  unitPrice: number;
  amount: number;
};
export type OwnInvoiceResponse = {
  id: string;
  visitId: string;
  clinicId: string;
  clinicName: string;
  petId: string;
  petName: string;
  state: "UNPAID" | "PAID" | "REFUNDED";
  lines: OwnInvoiceLineResponse[];
  subtotal: number;
  discountAmount: number;
  total: number;
  issuedAt: string;
  paymentMethod:
    ("CASH" | "BANK_TRANSFER" | null) | ("CASH" | "BANK_TRANSFER" | null);
  paidAt: string | null;
  refundedAt: string | null;
};
export type PastAppointmentsResponse = {
  appointments: AppointmentResponse[];
  page: number;
  totalPages: number;
};
export type VeterinarianResponse = {
  id: string;
  username: string;
};
export type VaccinationCallResponse = {
  vaccinationId: string;
  customerId: string;
  customerName: string | null;
  phoneNumber: string;
  petId: string;
  petName: string;
  vaccineName: string;
  nextDueDate: string;
};
export type TimeSlotResponse = {
  startsAt: string;
  remainingCapacity: number;
};
export type RemovedServiceResponse = {
  id: string;
  visitId: string;
  serviceId: string;
  serviceName: string;
  removedBy: string;
  removedAt: string;
};
export const {
  useVisitRecordWeightMutation,
  useSurgeryEditMutation,
  useServicePerformedOverridePriceMutation,
  useVisitWriteMedicalRecordMutation,
  useVaccineGetQuery,
  useVaccineEditMutation,
  useServiceGetQuery,
  useServiceEditMutation,
  useServiceCategoryGetQuery,
  useServiceCategoryEditMutation,
  usePetGetQuery,
  usePetEditMutation,
  usePetPhotoAttachMutation,
  useMedicineGetQuery,
  useMedicineEditMutation,
  useInvoiceEditMutation,
  useInvoiceDeleteMutation,
  useCustomerGetQuery,
  useCustomerEditDetailsMutation,
  useCurrentCustomerGetQuery,
  useCurrentCustomerEditDetailsMutation,
  useClinicGetQuery,
  useClinicEditMutation,
  useSlotCapacityGetQuery,
  useSlotCapacitySetMutation,
  useOpeningHoursGetQuery,
  useOpeningHoursSetMutation,
  useAutomaticBillingOfMicrochipImplantsQuery,
  useAutomaticBillingChooseForMicrochipImplantsMutation,
  useAutomaticBillingOfHealthCertificatesQuery,
  useAutomaticBillingChooseForHealthCertificatesMutation,
  useVaccinationVaccinateMutation,
  useSurgeryStartMutation,
  useSurgeryFinishMutation,
  useServicePerformedListQuery,
  useServicePerformedAddMutation,
  usePrescriptionListQuery,
  usePrescriptionPrescribeMutation,
  useMicrochipImplantImplantMutation,
  useHealthCertificateIssueMutation,
  useHealthCertificateRevokeMutation,
  useVisitGoOnWithoutAnesthesiaConsentMutation,
  useVisitCompleteMutation,
  useAnesthesiaConsentListQuery,
  useAnesthesiaConsentRecordMutation,
  useAnesthesiaConsentStartPhotoUploadMutation,
  useVisitAddAddendumMutation,
  useVaccineListQuery,
  useVaccineCreateMutation,
  useVaccineDeactivateMutation,
  useStaffMemberListQuery,
  useStaffMemberCreateMutation,
  useStaffMemberResetPasswordMutation,
  useStaffMemberMoveMutation,
  useStaffMemberDeactivateMutation,
  useServiceListQuery,
  useServiceCreateMutation,
  useServiceDeactivateMutation,
  useServiceCategoryListQuery,
  useServiceCategoryCreateMutation,
  useServiceCategoryDeactivateMutation,
  usePetPhotoStartUploadMutation,
  useMicrochipRecordMutation,
  useMicrochipCorrectNumberMutation,
  usePetMarkNoLongerOwnedMutation,
  usePetMarkDeceasedMutation,
  usePayOsWebhookReceiveMutation,
  useMedicineListQuery,
  useMedicineCreateMutation,
  useMedicineDeactivateMutation,
  useInvoiceRefundMutation,
  useInvoiceRequestPaymentLinkMutation,
  useInvoicePayInCashMutation,
  useCustomerFindByPhoneNumberQuery,
  useCustomerCreateMutation,
  useCustomerChangePhoneNumberMutation,
  useCustomerPetListQuery,
  useCustomerPetAddMutation,
  useOwnPetListQuery,
  useOwnPetAddMutation,
  useOwnInvoiceRequestPaymentLinkMutation,
  useOwnDeviceRegisterMutation,
  useOwnAppointmentBookMutation,
  useOwnAppointmentCancelMutation,
  useClinicListQuery,
  useClinicCreateMutation,
  useClinicVisitOnDateQuery,
  useClinicVisitStartMutation,
  useClinicDeactivateMutation,
  useClosureDayListQuery,
  useClosureDayAddMutation,
  useClinicAppointmentDailyScheduleQuery,
  useClinicAppointmentBookMutation,
  useStaffSignInSignOutMutation,
  useStaffSignInSignInMutation,
  useStaffSignInRefreshMutation,
  useCustomerSignInSignOutMutation,
  useCustomerSignInSignInMutation,
  useCustomerSignInRefreshMutation,
  useAppointmentCheckInMutation,
  useAppointmentCancelMutation,
  useVisitInvoiceGetQuery,
  useStaffMemberGetQuery,
  useCurrentStaffMemberGetQuery,
  useReportVisitsQuery,
  useReportRevenueQuery,
  useReportNextDueDatesQuery,
  useMicrochipFindByNumberQuery,
  usePetVisitVisitsOfPetQuery,
  useVaccinationRecordOfPetQuery,
  useMicrochipEarlierNumbersQuery,
  usePetHealthCertificateOfPetQuery,
  useOwnPetHistoryVisitsQuery,
  useVaccinationRecordOfOwnPetQuery,
  useOwnPetHistoryPrescriptionsQuery,
  usePetHealthCertificateOfOwnPetQuery,
  useOwnInvoiceListQuery,
  useOwnAppointmentUpcomingQuery,
  useOwnAppointmentPastQuery,
  useClinicVisitOpenQuery,
  useClinicVeterinarianListQuery,
  useVaccinationCallListQuery,
  useTimeSlotListQuery,
  useClinicInvoiceOnDateQuery,
  useServicePerformedRemoveMutation,
  useOwnDeviceUnregisterMutation,
  useClosureDayRemoveMutation,
} = injectedRtkApi;
