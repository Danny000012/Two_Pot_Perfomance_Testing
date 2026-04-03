import http from 'k6/http';
import { sleep, check } from 'k6';
import claimsHelper from '../functions/iClaims.js';
import updateModelFromResponse from '../data/claimsModel.js'
import { model } from '../data/claimsModel.js';
import { fullClaim } from '../data/fullClaim.js';

import oracleHelper from '../functions/oracle.js';
import { getToken } from './../functions/authHelper.js';
import validationDocumentHelper from './../functions/validationDocument.js'
import validationPaymentDetailsHelper from './../functions/validationPaymentDetails.js'
import { SharedArray } from 'k6/data';
import { pdfData } from '../data/pdfData.js';


const data = new SharedArray(`Members and Ids`, function(){
  return JSON.parse(open(`../data/members.json`));
})

// AddDocs and Submission.
export const options = {
  vus : 5,
  iterations: 5
}

// Comment AddDocs and Submission.
// export const options = {
//     stages: [
//       { duration: '1m', target: 10 }, 
//       { duration: '1m', target: 15 },
//       { duration: '1m', target: 20 },
//       { duration: '1m', target: 25 }, 
//       { duration: '1m', target: 30 }, 
//       { duration: '1m', target: 35 }, 
//       { duration: '2m', target: 40 },
//       { duration: '2m', target: 45 },
//       { duration: '2m', target: 50 }, 
//       { duration: '2m', target: 55 }, 
//       { duration: '2m', target: 60 }, 
//       { duration: '2m', target: 65 },
//       { duration: '2m', target: 70 },
//       { duration: '2m', target: 75 }, 
//       { duration: '2m', target: 80 }, 
//       { duration: '2m', target: 85 },
//       { duration: '2m', target: 90 },
//       { duration: '2m', target: 95 }, 
//       { duration: '2m', target: 100 }, 
//   ],
//};

// The function that defines VU logic.
//
// See https://grafana.com/docs/k6/latest/examples/get-started-with-k6/ to learn more
// about authoring k6 scripts.
//

export default function () {
  
  const member = data[__VU -1];

  if (!member) {
    console.error(`No member found for index ${memberIndex}`);
    return;
  }
  
  const { 
    CaseMemberKey: caseMemberKey,
     DigitalID: digitalId ,
      IDNumber: idNumber,
      Name: memberName,
      Surname: memberSurname,
      DOB: memberDOB} = member;


  let token = getToken(digitalId);
  if (!token) {
    console.error('Failed to get token');
    return;
  }

  const listClaimsResponse = oracleHelper.listClaims(caseMemberKey, token);
  check(listClaimsResponse, {
    'List claims status is 204': (r) => r.status === 204,
    'List claims data is defined': (r) => r !== undefined,
  });

  // Step 1: Retrieve Claim ID
  const claimIdResponse = claimsHelper.getClaimId(caseMemberKey, token);

  // Log the full response for inspection

  // Parse the response body if it's a string
  const responseBody = typeof claimIdResponse.body === 'string'
    ? JSON.parse(claimIdResponse.body)
    : claimIdResponse.body;

  let claim = claimIdResponse.json();
  // Extract claimId from the response data
  let claimId = claim.data;

  // Check if the claimId response status is 200
  check(claimIdResponse, {
    'Get claimId status is 200': (r) => r.status === 200,
    'ClaimId is defined': (r) => responseBody.data !== undefined && responseBody.data !== null,
  });

  // Validate if claimId is greater than 0
  const isClaimIdValid = claimId > 0;
  check(claimIdResponse, {
    'ClaimId is valid': () => isClaimIdValid,
  });

  //console.log(`Claimd ID: ${claimId}`);
  // Proceed based on the validity of claimId
  if (claimId === 0) {
    console.warn("Claim ID is 0 or invalid. Proceeding with claim creation.");

    // Step 2: Create a New Claim
    const claimsData = claimsHelper.createClaim(caseMemberKey, token);
    if (claimsData.status === 200) {
      // Successful claim creation
      check(claimsData, {
        'Create Claim status is 200': (r) => r.status === 200,
      });
      claim = claimsHelper.getClaimId(caseMemberKey, token);
      // Extract new claim ID
      claimId = claim.data;
    }
  }

  if(claimId === 0) fail(`Did not find claim after attempting to create a claim`);

  // Retrieve and validate person data
  const personData = claimsHelper.getPerson(claimId, token);
  if (personData.status == 200) {
    check(personData, {
      'personData status is 200': (r) => r.status === 200,
      'personData data is defined': (r) => r !== undefined,
    });
  }
  else {
    check(personData, {
      'personData status is 204': (r) => r.status === 204,
    });
  }
  
  model.savePerson = personData.json();
  const personResponseBody = personData.json();

  // Log the full response for inspection
  // Check if the person data response status is 200 and validate data
  check(personData, {
    'Get person status is 200': (r) => r.status === 200,
    'Person claimId is defined': (r) => personResponseBody.claimId !== undefined,
    'Person id is defined': () => personResponseBody.id !== undefined,
  });

  const contactDetails = claimsHelper.getContactDetails(claimId, token);
  check(contactDetails, {
    'Get contact details status is 200': (r) => r.status === 200,
    'Contact details are defined': (r) => r !== undefined,
  });
  model.saveContactDetails = contactDetails.json();
 // console.log( model.saveContactDetails )
 
  const address = claimsHelper.getAddress(claimId, token);
  if (address.status == 200) {
    check(address, {
      'address status is 200': (r) => r.status === 200,
      'address data is defined': (r) => r !== undefined,
    });
  }
  else {
    check(address, {
      'address status is 204': (r) => r.status === 204,
    });
  }

  model.saveAddress = address.json()[0];

  const brokerDetails = claimsHelper.getBrokerDetails(claimId, token);
 
  if (brokerDetails.status == 200) {
    check(brokerDetails, {
      'brokerDetails status is 200': (r) => r.status === 200,
      'brokerDetails data is defined': (r) => r !== undefined,
    });

    model.saveBrokerDetails = brokerDetails.json();
  }
  else {
    check(brokerDetails, {
      'brokerDetails status is 204': (r) => r.status === 204,
    });
  }

  const memberProductResponse = oracleHelper.getMemberProduct(caseMemberKey, token);
  check(memberProductResponse, {
    'Get member product status is 200': (r) => r.status === 200,
    'Get member product data is defined': (r) => r !== undefined,
  });

  model.saveMemberProduct = memberProductResponse.json();
  fullClaim.memberProduct = model.saveMemberProduct;
 
  const person = claimsHelper.savePerson(model.savePerson, token);
  check(person, {
    'person status is 200': (r) => r.status === 200,
    'Person data is defined': (r) => r !== undefined,
  });

  model.savePerson = person.json();

  // const contactDetailsData = claimsHelper.saveContactDetails(model.saveContactDetails, token);
  // check(contactDetailsData, {
  //   'person status is 200': (r) => r.status === 200,
  //   'Person data is defined': (r) => r !== undefined,
  // });
  
  const addressData = claimsHelper.saveAddress(model.saveAddress, token);
  check(addressData, {
    'addressData status is 200': (r) => r.status === 200,
    'addressData data is defined': (r) => r !== undefined,
  });

  model.saveBrokerDetails.claimID = claimId;

  const brokerDetailsData = claimsHelper.saveBrokerDetails(model.saveBrokerDetails, token);
  
  check(brokerDetailsData, {
    'brokerDetailsData status is 200': (r) => r.status === 200,
    'brokerDetailsData data is defined': (r) => r !== undefined,
  });

  model.saveMemberProduct.claimID = claimId;
  const memberProductData = claimsHelper.getClaimMemberProduct( claimId, token);
  
  check(memberProductData, {
    'memberProductData status is 200': (r) => r.status === 200,
    'memberProductData data is defined': (r) => r !== undefined,
  });

  const memProductID = memberProductData.json();
  fullClaim.memberProduct.id = memProductID.id;

  const getEEExit = claimsHelper.getEEExit(claimId, token);
  
  check(getEEExit, {
    'Get EEExit details status is 200': (r) => r.status === 200,
    'getEEExit rcEEExitType is correct': (r) => r.json().rcEEExitType === "1",
  });

  let claimData = claimsHelper.getClaim(claimId,token).json(); 

  fullClaim.activeInd = claimData.activeInd;
  fullClaim.createdBy = claimData.createdBy;
  fullClaim.schemeCode = claimData.schemeCode;
  fullClaim.schemeName = claimData.schemeName;
  fullClaim.payrollNumber = claimData.payrollNumber;
  fullClaim.memberReference = claimData.memberReference;
  fullClaim.billgroupKey = claimData.billgroupKey;
  fullClaim.rcClaimType = claimData.rcClaimType;
  fullClaim.rcClaimStatus = claimData.rcClaimStatus;
  fullClaim.rcERStatus = claimData.rcERStatus;
  fullClaim.rcClaimType = claimData.rcClaimType;
  fullClaim.rcClaimStatus = claimData.rcClaimStatus;
  fullClaim.rcERStatus = claimData.rcERStatus;
  fullClaim.rcArrangement = claimData.rcArrangement;
  fullClaim.rcRetirementBenefit = claimData.rcRetirementBenefit;
  fullClaim.rcPlanType = claimData.rcPlanType;
  fullClaim.rcPreserver = claimData.rcPreserver;
  fullClaim.rcChorusStatus = claimData.rcChorusStatus;
  fullClaim.mlc = claimData.mlc;
  fullClaim.erEmail = claimData.erEmail;
  fullClaim.nra = claimData.nra;
  fullClaim.cru = claimData.cru;
  fullClaim.rcCRUTimeframe = claimData.rcCRUTimeframe;
  fullClaim.rcCancelReason = claimData.rcCancelReason;
  fullClaim.awdBusinessUnit = claimData.awdBusinessUnit;
  fullClaim.exitDetailsMatch = claimData.exitDetailsMatch;

  model.saveEEExit = getEEExit.json();
  fullClaim.id = claimId;
  fullClaim.eeExit = model.saveEEExit;
  fullClaim.person = model.person;
  fullClaim.contact = {
    addresses: [model.saveAddress]
  };
  fullClaim.contact.id = model.saveContactDetails.id,
  fullClaim.contact.activeInd= model.saveContactDetails.activeInd,
  fullClaim.contact.mobileNumber= model.saveContactDetails.mobileNumber,
  fullClaim.contact.emailAddress= model.saveContactDetails.emailAddress,
  fullClaim.contact.rcMethodOfComms= model.saveContactDetails.rcMethodOfComms,
  fullClaim.contact.sameAddress= false,
 
  fullClaim.broker = model.saveBrokerDetails;
  fullClaim.caseMemberKey = caseMemberKey;  
  
  const saveEEExit = claimsHelper.saveEEExit(fullClaim, token);
  
  check(saveEEExit, {
    'Save EEExit details status is 200': (r) => r.status === 200,
  });

  const potBreakdownData = validationPaymentDetailsHelper.getPotBreakdown(fullClaim, token);
  check(potBreakdownData, {
    'Get Pot Breakdown status is 200': (r) => r.status === 200,
    'Get Pot Breakdown response time is less than 500ms': (r) => r.timings.duration < 500,
  });

  const _listExitPayments = claimsHelper.listExitPayments(model.listExitPayments, token);
  check(_listExitPayments, {
    'listExitPayments details status is 200': (r) => r.status === 200,
    'listExitPayments data is defined': (r) => r !== undefined,
  });

  const paymentDetailsData = claimsHelper.getPaymentDetails(claimId, token);

  if (paymentDetailsData.status == 200) {
    check(paymentDetailsData, {
      'payment details status is 200': (r) => r.status === 200,
      'payment details data is defined': (r) => r !== undefined,
    });
  }
  else {
    check(paymentDetailsData, {
      'payment details status is 204': (r) => r.status === 204,
      'payment details data is defined': (r) => r !== undefined,
    });
  }

  const eeLiens = claimsHelper.getEELiens(claimId, token);
  let existingLien;
  if (eeLiens.status == 200) {
    check(eeLiens, {
      'eeLiens status is 200': (r) => r.status === 200,
      'eeLiens data is defined': (r) => r !== undefined,
    });

    existingLien = eeLiens.json()[0];
  }
  else {
    check(eeLiens, {
      'eeLiens status is 204': (r) => r.status === 204,
      'eeLiens data is defined': (r) => r !== undefined,
    });
  }
  
  //gets liens from oracle
  const memberLiensResponse = oracleHelper.getMemberLiens(caseMemberKey, token);
  if(memberLiensResponse.status === 200){
    check(memberLiensResponse, {
      'Get member liens status is 200': (r) => r.status === 200,
    });
  }
  else{
    check(memberLiensResponse, {
      'Get member liens status is 204': (r) => r.status === 204,
    });
  }
  
  let pymnt = paymentDetailsData.json();
  // pymnt.claimID = claimId;
  // pymnt.cashPercentage = pymnt.cashAmount / model.saveMemberProduct.totalFundBalance;
  model.savePaymentDetails = pymnt;

  const PaymentDetails = claimsHelper.savePaymentDetails(pymnt, token);
  check(PaymentDetails, {
    'PaymentDetails status is 200': (r) => r.status === 200,
    'PaymentDetails data is defined': (r) => r !== undefined,
  });

  fullClaim.payment = pymnt;

  if(existingLien === undefined){
    model.saveEELien[0].claimID = model.saveEELien[0].claimID;
  }
  else{
    model.saveEELien[0] = existingLien;
  }
  const saveEELien = claimsHelper.saveEELien(model.saveEELien[0], token);
  if(saveEELien.status === 200){
    check(saveEELien, {
      'save eeliens status is 200': (r) => r.status === 200,
    });
  }
  else{
    check(saveEELien, {
      'save eeliens liens status is 204': (r) => r.status === 204,
    });
  }
 
  fullClaim.eeLiens = saveEELien.json().results;

  const liens = claimsHelper.getEELiens(claimId, token);
  fullClaim.eeLiens = liens.json();

  const employerDetails = claimsHelper.confirmEmployeeDetails({claimId: claimId}, token);
  check(employerDetails, {
    'employeeDetails status is 200': (r) => r.status === 200,    
  });

  const fundsDetails = claimsHelper.getFundDetails(claimId, token);
  check(fundsDetails, {
    'fundsDetails status is 200': (r) => r.status === 200,
    'fundsDetails data is defined': (r) => r !== undefined,
  });

  //change this to get from claim
  const transferFundsResponse = oracleHelper.getTransferFunds(caseMemberKey, token);

  if (transferFundsResponse.status == 200) {
    check(transferFundsResponse, {
      'transfer funds status is 200': (r) => r.status === 200,
      'transfer funds data is defined': (r) => r !== undefined,
    });
  }
  else {
    check(transferFundsResponse, {
      'transfer funds status is 204': (r) => r.status === 204,
      'transfer funds data is defined': (r) => r !== undefined,
    });
  }

  const PaymentDetails2 = claimsHelper.savePaymentDetails(fullClaim.payment, token);
  check(PaymentDetails2, {
    'PaymentDetails status is 200': (r) => r.status === 200,
    'PaymentDetails data is defined': (r) => r !== undefined,
  });

  // let trnsfund = model.saveTransferFund;
  // trnsfund.claimID = claimId;
  // trnsfund.transferAmount = model.saveMemberProduct.totalFundBalance - model.savePaymentDetails.cashAmount;
  // model.saveTransferFund = trnsfund;

  //uses the existing test data
  model.saveTransferFund = fundsDetails.json()[0];
  model.saveTransferFund.claimID = claimId;
  //uses the funds from claims that already exist
  fullClaim.funds = fundsDetails.json();

  const transferFunds = claimsHelper.saveTransferFund(model.saveTransferFund, token);
  check(transferFunds, {
    'Transfer funds status is 200': (r) => r.status === 200,
    'Transfer funds data is defined': (r) => r !== undefined,
  });

  const paymentSplitResponse = validationPaymentDetailsHelper.paymentSplitRequest(fullClaim, token);
  //console.log(paymentSplitResponse);
  
  check(paymentSplitResponse, {
    'Payment Split Request status is 200': (r) => r.status === 200,
    'Payment Split Request response time is less than 500ms': (r) => r.timings.duration < 500,
    'Payment Split Request has expected data': (r) => r !== undefined
  });

  const paymentSplitData = paymentSplitResponse.json().validationResults;
  //fullClaim.validationResults = paymentSplitData;

  const bankDetails = claimsHelper.getBankDetails(claimId, token);
  model.saveBank = bankDetails.json();
  if (bankDetails.status == 200) {
    check(bankDetails, {
      'bankDetails status is 200': (r) => r.status === 200,
      'bankDetails data is defined': (r) => r !== undefined,
    });
  }
  else {
    check(bankDetails, {
      'bankDetails status is 204': (r) => r.status === 204,
      'bankDetails data is defined': (r) => r !== undefined,
    });
  }

  model.saveBank.claimID = claimId;
  const bank = claimsHelper.saveBank(model.saveBank, token);

  check(bank, {
    'bank status is 200': (r) => r.status === 200,
    'bank data is defined': (r) => r !== undefined,
  });
  fullClaim.bank = model.saveBank;

  const validClaim = claimsHelper.validateClaim(fullClaim, token, 'BNK');
  check(validClaim, {
    'validClaim BANK is 200': (r) => r.status === 200,
    'validClaim BANK is defined': (r) => r !== undefined,
  });

  fullClaim.validationResults = validClaim.json().results;
  //console.log(fullClaim.validationResults);
  
  const documents = claimsHelper.getDocuments(claimId, token);
  let existingDocuments = [];
  if (documents.status == 200) {
    check(documents, {
      'documents status is 200': (r) => r.status === 200,
      'documents data is defined': (r) => r !== undefined,
    });
    existingDocuments = documents.json();
  }
  else {
    check(documents, {
      'documents status is 204': (r) => r.status === 204,
    });
  }

  if (bankDetails.status == 200) {
    check(bankDetails, {
      'bankDetails status is 200': (r) => r.status === 200,
      'bankDetails data is defined': (r) => r !== undefined,
    });
  }
  else {
    check(bankDetails, {
      'bankDetails status is 204': (r) => r.status === 204,
      'bankDetails data is defined': (r) => r !== undefined,
    });
  }

  const requiredDocuments = validationDocumentHelper.getRequiredDocuments(fullClaim, token);
  
  check(requiredDocuments, {
    'requiredDocuments is 200': (r) => r.status === 200,
    'requiredDocuments is defined': (r) => r !== undefined,
  });

  const documentType = requiredDocuments.json();

  // model.addDocument.claimID = claimId;
  // model.addDocument.memberReference = fullClaim.memberReference;
  // model.addDocument.schemeCode = fullClaim.schemeCode;
  // model.addDocument.documentData = pdfData;

  const addDocuments = claimsHelper.addDocument(model.addDocument, token);
  
  check(addDocuments, {
    'addDocuments is 200': (r) => r.status === 200,
  });

  // const validSubmitClaim = claimsHelper.validateClaim(fullClaim, token, 'SUB');
  // check(validSubmitClaim, {
  //   'validClaim Submit is 200': (r) => r.status === 200,
  //   'validate claim results check': (r) => r.json().isSuccess === true
  // });

  const submitClaim = claimsHelper.submitClaim(claimId, token);
  check(submitClaim, {
    'submitClaim is 200': (r) => r.status === 200,
    'submit claim results check': (r) => r.json().isSuccess === true
  });

  sleep(1);
}


