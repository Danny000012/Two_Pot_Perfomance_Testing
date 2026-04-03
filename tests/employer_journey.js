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
  vus : 20,
  iterations: 20
}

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

    const listSchemesResponse = oracleHelper.listSchemes(caseMemberKey, token);
    check(listSchemesResponse, {
      'List schemes status is 204': (r) => r.status === 204,
      'List schemes data is defined': (r) => r !== undefined,
    });

    const getClaimList = claimsHelper.getClaimList(searchRequest, token);
    check(getClaimList, {
      'claim list status is 200': (r) => r.status === 200,
      'claim list data is defined': (r) => r !== undefined,
    });

    const getClaim = claimsHelper.getClaim(claimId, token);
    check(getClaim, {
      'getClaim status is 200': (r) => r.status === 200,
      'getClaim data is defined': (r) => r !== undefined,
    });

    const getERExit = claimsHelper.getERExit(claimId, token)
    check(getERExit, {
      'getERExit status is 200': (r) => r.status === 200,
      'getERExit data is defined': (r) => r !== undefined,
    });

    const getERLiens = claimsHelper.getERLiens(claimId, token)
    check(getERLiens, {
      'getERLiens status is 200': (r) => r.status === 200,
      'getERLiens data is defined': (r) => r !== undefined,
    });

    const saveERExit = claimsHelper.saveERExit(claimERExit)
    check(saveERExit, {
      'saveERExit status is 200': (r) => r.status === 200,
      'saveERExit data is defined': (r) => r !== undefined,
    });

    const saveERLien = claimsHelper.saveERLien(lien, token)
    check(saveERLien, {
      'saveERLien status is 200': (r) => r.status === 200,
      'saveERLien data is defined': (r) => r !== undefined,
    });

    const documents = claimsHelper.getDocuments(claimId, token);
    check(documents, {
      'documents status is 200': (r) => r.status === 200,
      'documents data is defined': (r) => r !== undefined,
    });

    const requiredDocuments = validationDocumentHelper.getRequiredDocuments(fullClaim, token);
    check(requiredDocuments, {
      'requiredDocuments is 200': (r) => r.status === 200,
      'requiredDocuments is defined': (r) => r !== undefined,
    });

    const addDocuments = claimsHelper.addDocument(model.addDocument, token);
    check(addDocuments, {
      'addDocuments is 200': (r) => r.status === 200,
    });

    const confirmEmployerDetails = claimsHelper.confirmEmployerDetails(ClaimIdRequest, token)
    check(confirmEmployerDetails, {
      'confirmEmployerDetails is 200': (r) => r.status === 200,
    });
}
