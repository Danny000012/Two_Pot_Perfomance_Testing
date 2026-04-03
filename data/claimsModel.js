export let fullContactModel = {
  contact: {
    "activeInd": null,
    "mobileNumber": null,
    "emailAddress": null,
    "rcMethodOfComms": null,
    "sameAddress": false,
    "addresses": [
      {
        "contactID": 1691,
        "rcAddressType": "R",
        "addressLine3": "123",
        "activeInd": 1,
        "chorusWorkId": "",
        "claimID": 1694,
        "addressLine1": "",
        "addressLine2": "",
        "addressLine4": "ABC Street",
        "addressLine5": "Pinelands",
        "addressCity": "Cape Town",
        "addressPostCode": "8000",
        "id": 9105
      }
    ],
    "id": null
  }
}


export let model = {
  createClaim: {
    caseMemberKey: '',
    createdBy: '',
    exitReason: '',
    exitDate: ''
  },
  savePerson: {
    claimId: 0,
    rcTitle: '01',
    firstname: '',
    surname: '',
    maritalStatus: '',
    rcGender: '1',
    dateOfBirth: '',
    identityNumber: '',
    passportNumber: '',
    rcCountryOfIssue: 'South Africa',
    taxNumber: '1257104644',
    notTaxRegistered: false,
    notTaxRegisteredPassport: '',
    rcNoTaxNumberCountry: '',
    chorusWorkId: '',
    id: 0,
    activeInd: 1
  },
  saveContactDetails: {
    claimID: 0,
    mobileNumber: '',
    emailAddress: '',
    rcMethodOfComms: '',
    sameAddress: false,
    chorusWorkIdMobile: '',
    chorusWorkIdEmail: '',
    addresses: null,
    id: 0,
    activeInd: 0
  },
  saveAddress: {
    claimID: 0,
    contactID: 0,
    rcAddressType: '1',
    addressLine1: '2',
    addressLine2: '3',
    addressLine3: '4',
    addressLine4: '5',
    addressLine5: '6',
    addressCity: '7',
    addressPostCode: '8',
    chorusWorkId: '',

    activeInd: 1
  },
  saveBrokerDetails: {
    id: 0,
    activeInd: 1,
    claimID: 0,
    name: 'BigBroker Man',
    contactNumber: '0821234567',
    emailAddress: 'BigBroker@oldmutual.com'
  },
  saveMemberProduct: {
    id: 0,
    activeInd: 0,
    claimID: 0,
    effectiveDate: '',
    totalFundBalance: 0,
    vestedProvidentAmount: 0,
    vestedPensionAmount: 0,
    savingsAmount: 0,
    savingsAmount_Pending: 0,
    retirementAmount: 0,
    cashAtRetirement: 0,
    cashAtWithdrawal: 0,
    alreadyClaimedSPW: false,
    lastWithdrawalDate: null,
    spwMinInServiceClaimThreshold: 0,
    spwMaxFullClaimThreshold: 0
  },
  saveEEExit: {
    id: 0,
    activeInd: 0,
    rcEEExitType: '',
    eeExitDate: ''
  },
  listExitPayments: {
    rcArrangement: 'SF',
    rcRetirementBenefit: 'DC',
    rcPlanType: 'PROV',
    preserver: 'E',
    optOut: true,
    rcClaimType: '0',
    rcExitType: '1',
    rcMethodOfPayment: "1",
    exitDate: '2024-09-30'
  },
  savePaymentDetails: {
    id: 0,
    activeInd: 1,
    claimID: 0,
    cashAmount: 100,
    rcMethodOfPayment: "1",
    cashPercentage: 5,
    transferPercentage: 95,
    rcRandPercOption: "P",
    maxCashSelected: false,
    savingsPercentage: 0,
    maxSavingsSelected: false,
    rcSavingsRandPercOption: "P",
    annualIncome: 0
  },
  saveEELien: [
    {
      id: 0,
      activeInd: 1,
      claimID: 0,
      rcLienType: '1',

    }
  ],
  confirmEmployeeDetails: {
    claimID: 0,
    termsAndConditionsDate: ''
  },
  saveTransferFund: {
    id: 0,
    activeInd: 1,
    claimID: 0,
    payerKey: 2061691,
    fundType: "APR",
    fundName: "SANLAM STAFF UMBRELLA PENSION FUND",
    fundContact: "Bob",
    fundContactNumber: "0845677279",
    fundBankName: "ABSA",
    fundBankAccount: "4073214052",
    ifla: false,
    fundBankAccountHolder: "Sanlam Staff Umbrella Pension Fund",
    fundBankBranch: "632005",
    fundBankAccountType: "Current Account",
    omAdministered: false,
    rcRandPercOption: "P",
    transferPercentage: 100,
    transferAmount: 0
  },
  saveBank: {
    id: 0,
    activeInd: 1,
    claimID: 0,
    bankCode: "POST",
    branchCode: "460005",
    accountNumber: "9876541230",
    bankAccountType: "1"
  },
  addDocument: {
    claimID: 0,
    documentName: 'SecurityFile.pdf',
    memberReference: '',
    schemeCode: '',
    documentData: null,
    rcDocumentType: 'SCLM0011'
  },
  submitClaim: {
    claimID: 0,
    termsAndConditionsDate: ''
  }
};

// Function to update the model from response
export function updateModelFromResponse(response, key) {
  if (response && response.status === 200) {
    try {
      const data = response.json();
      if (model[key]) {
        Object.assign(model[key], data);
      } else {
        console.error(`Model key ${key} does not exist.`);
      }
    } catch (error) {
      console.error(`Failed to parse response for ${key}:`, error);
    }
  } else {
    console.error(`Failed to update model for ${key}: ${response.status}`);
  }
}

export default updateModelFromResponse;