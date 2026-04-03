import http from 'k6/http';
import { check } from 'k6';

const baseUrl = 'https://wscorporatemyclaim.intranet.qai:3571/iClaims/api';
const apiKey = __ENV.CorporateTwoPotKey;

const claimsHelper = {
    getClaimId: function(caseMemberKey, token) {
        let res = http.get(`${baseUrl}/Claim/GetClaimID/${caseMemberKey}`, {
            headers: {
              'x-api-key': apiKey,
              'Authorization': `Bearer ${token}`
            }
        });

        check(res, {
            'get claimID status is 200': (r) => r.status === 200,
            'get claimID has data': (r) => r.json('data') !== undefined
        });

        return res;
    },

    createClaim: function(caseMemberKey, token) {
        // Define the URL for the POST request
        const url = `${baseUrl}/Claim/CreateClaim`;
        
        // Construct the payload as a JSON string
        const payload = JSON.stringify({
            caseMemberKey: caseMemberKey,
            createdBy: 'MBR', // Add other required fields here
            exitReason: '1',
            exitDate: '2024-09-30'
        });
    
        // Make the POST request
        let res = http.post(url, payload, {
            headers: {
                'Content-Type': 'application/json', // Ensure content type is specified
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });
    
        // Validate the response status
        check(res, {
            'create claim status is 200': (r) => r.status === 200,
        });
    
        
        
    },
    
    getClaim: function(claimId, token) {
        let res = http.get(`${baseUrl}/Claim/GetClaim/${claimId}`, {
            headers: {
              'x-api-key': apiKey,
              'Authorization': `Bearer ${token}`
            }
        });

        check(res, {
            'get claim status is 200': (r) => r.status === 200,
        });

        return res;
    },

    getPerson: function(claimId, token) {
        let res = http.get(`${baseUrl}/Person/GetPerson/${claimId}`, {
            headers: {
              'x-api-key': apiKey,
              'Authorization': `Bearer ${token}`
            }
        });

        check(res, {
            'get person status is 200': (r) => r.status === 200,
        });
       
        return res;
    },

    getContactDetails: function(claimId, token) {
        let res = http.get(`${baseUrl}/ContactDetails/GetContactDetails/${claimId}`, {
            headers: {
              'x-api-key': apiKey,
              'Authorization': `Bearer ${token}`
            }
        });

        check(res, {
            'get contact details status is 200': (r) => r.status === 200,
        });
        
        return res;
    },

    getAddress: function(claimId, token) {
        let res = http.get(`${baseUrl}/Address/GetAddress/${claimId}`, {
            headers: {
              'x-api-key': apiKey,
              'Authorization': `Bearer ${token}`
            }
        });
        
        return res;
    },

    getBrokerDetails: function(claimId, token) {
        let res = http.get(`${baseUrl}/BrokerDetails/GetBrokerDetails/${claimId}`, {
            headers: {
              'x-api-key': apiKey,
              'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },

    // POST method for /Person/Save
    savePerson: function(PersonData, token) {    


        let res = http.post(`${baseUrl}/Person/Save`,
            JSON.stringify(PersonData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type':'application/json'
                }
            }
        );
    
        check(res, {
            'save person status is 200': (r) => r.status === 200,
        });
        
        return res;
    },

    // POST method for /ContactDetails/Save
    saveContactDetails: function(contactDetailsData, token) {
        let res = http.post(`${baseUrl}/ContactDetails/Save`,
            contactDetailsData,
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type':'application/json'
                }
            }
        );

        // Validate the response status
        check(res, {
            'save contact details status is 200': (r) => r.status === 200,
        });
        
        // Return the response JSON data
        return res;
    },

    // POST method for /Address/Save
    saveAddress: function(AddressData, token) {
        // Make the HTTP POST request
        
        let res = http.post(`${baseUrl}/Address/Save`,
            JSON.stringify(AddressData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type':'application/json'
                },
            }
        );

        // Validate the response status
        check(res, {
            'save address status is 200': (r) => r.status === 200,
        });
        
        // Return the response JSON data
        return res;
    },

    // POST method for /BrokerDetails/Save
    saveBrokerDetails: function(brokerDetailsData, token) {
        
        let res = http.post(`${baseUrl}/BrokerDetails/Save`,
            JSON.stringify(brokerDetailsData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type':'application/json'
                }
            }
        );

        // Validate the response status
        check(res, {
            'save broker details status is 200': (r) => r.status === 200,
        });
        
        // Return the response JSON data
        return res;
    },

    // POST method for /MemberProduct/Save
    saveMemberProduct: function(memberProductData, token) {
        let res = http.post(`${baseUrl}/MemberProduct/Save`,
            JSON.stringify(memberProductData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type':'application/json'
                }
            }
        );

        // Validate the response status
        check(res, {
            'save member product status is 200': (r) => r.status === 200,
        });
       
        // Return the response JSON data
        return res;
    },
    getClaimMemberProduct: function(claimID, token) {
        let res = http.get(`${baseUrl}/MemberProduct/GetMemberProduct/${claimID}`,
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type':'application/json'
                }
            }
        );
       
        // Return the response JSON data
        return res;
    },

    getEEExit: function(claimId, token) {
        let res = http.get(`${baseUrl}/Exit/GetEEExit/${claimId}`, {
            headers: {
            'x-api-key': apiKey,
            'Authorization': `Bearer ${token}`
            }
        });
        
        return res;
    },

    // POST method for /Matrix/ListExitPayments
    listExitPayments: function(exitPaymentsData, token) {
        let res = http.post(`${baseUrl}/Matrix/ListExitPayments`,
            JSON.stringify(exitPaymentsData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // Validate the response status
        check(res, {
            'list exit payments status is 200': (r) => r.status === 200,
        });
    
        // Return the response JSON data
        return res;
    },

    // GET method for /PaymentDetails/GetPaymentDetails
    getPaymentDetails: function(claimId, token) {
        let res = http.get(`${baseUrl}/PaymentDetails/GetPaymentDetails/${claimId}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        check(res, {
            'get payment details status is 200': (r) => r.status === 200,
        });
        
        return res;
    },

    // GET method for /Lien/GetEELiens
    getEELiens: function(claimId, token) {
        let res = http.get(`${baseUrl}/Lien/GetEELiens/${claimId}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },

    // POST method for /Exit/SaveEEExit
    saveEEExit: function(eeExitData, token) {
        let res = http.post(`${baseUrl}/Exit/SaveEEExit`,
            JSON.stringify(eeExitData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        // Return the response JSON data
        return res;
    },

    // POST method for /PaymentSplit/GetPotBreakdown
    savePaymentSplitGetPotBreakdown: function(potBreakdownData, token) {
        let res = http.post(`${baseUrl}/PaymentSplit/GetPotBreakdown`,
            JSON.stringify(potBreakdownData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // Validate the response status
        check(res, {
            'save payment split status is 200': (r) => r.status === 200,
        });
    
        // Return the response JSON data
        return res;
    },

    // POST method for /PaymentDetails/Save
    savePaymentDetails: function(paymentDetailsData, token) {
        let res = http.post(`${baseUrl}/PaymentDetails/Save`,
            JSON.stringify(paymentDetailsData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // Validate the response status
        check(res, {
            'save payment details status is 200': (r) => r.status === 200,
        });
        
        // Return the response JSON data
        return res;
    },

    // POST method for /Lien/SaveEELien
    saveEELien: function(eeLienData, token) {
        let res = http.post(`${baseUrl}/Lien/SaveEELien`,
            JSON.stringify(eeLienData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // Validate the response status
        check(res, {
            'save EE lien status is 200': (r) => r.status === 200,
        });
        
        // Return the response JSON data
        return res;
    },

    // POST method for /Claim/ConfirmEmployeeDetails
    confirmEmployeeDetails: function(claimId, token) {
        let res = http.post(`${baseUrl}/Claim/ConfirmEmployeeDetails`,
            JSON.stringify(claimId),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return res;
    },

    // GET method for /TransferFund/GetFundDetails
    getFundDetails: function(claimId, token) {
        let res = http.get(`${baseUrl}/TransferFund/GetFundDetails/${claimId}`, {
            headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`
                }
            });

            check(res, {
                'get fund details status is 200': (r) => r.status === 200,
            });
            
            return res;
        },

    // POST method for /TransferFund/Save
    saveTransferFund: function(transferFundsData, token) {
        let res = http.post(`${baseUrl}/TransferFund/Save`,
            JSON.stringify(transferFundsData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // Validate the response status
        check(res, {
            'save transfer fund status is 200': (r) => r.status === 200,
        });
        
        // Return the response JSON data
        return res;
    },

    // GET method for /Bank/GetBankDetails
    getBankDetails: function(claimId, token) {
        let res = http.get(`${baseUrl}/Bank/GetBankDetails/${claimId}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        check(res, {
            'get bank details status is 200': (r) => r.status === 200,
        });

        return res;
    },

    // POST method for /Bank/Save
    saveBank: function(bankData, token) {      
        let res = http.post(`${baseUrl}/Bank/Save`,
            JSON.stringify(bankData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return res;
    },

    // POST method for /Claim/Validate
    validateClaim: function(claimValidationData, token, validate) {
        let res = http.post(`${baseUrl}/Claim/Validate?rcValidationProcess=${validate}`,
            JSON.stringify(claimValidationData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return res;
    },

    // GET method for /Document/GetDocuments
    getDocuments: function(claimId, token) {
        let res = http.get(`${baseUrl}/Document/GetDocuments/${claimId}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },
    
    // POST method for /Document/AddDocument
    addDocument: function(documentsData, token) {
        let res = http.post(`${baseUrl}/Document/AddDocument`,
            JSON.stringify(documentsData),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return res;
    },

    // POST method for /Claim/Submit
    submitClaim: function(claimData, token) {
        let res = http.post(`${baseUrl}/Claim/Submit`,
            JSON.stringify({
                claimID: claimData
            }),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
            
        );

        return res;
    },

    // GET method for /Claim/ClaimList
    getClaimList: function(searchRequet, token) {
        let res = http.get(`${baseUrl}/Claim/ClaimList${searchRequet}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },

    // Get method for /Exit/GetERExit
    getERExit: function(claimId, token) {
        let res = http.get(`${baseUrl}/Exit/GetERExit${claimId}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },

    // Get method for /Lien/GetERLiens
    getERLiens: function(claimId, token) {
        let res = http.get(`${baseUrl}/Lien/GetERLiens${claimId}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },

    // POST method for /Exit/SaveERExit
    saveERExit: function(claimERExit, token) {
        let res = http.get(`${baseUrl}/Exit/SaveERExit${claimERExit}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },

    // POST method for /Lien/SaveERLien
    saveERLien: function(lien, token) {
        let res = http.get(`${baseUrl}/Lien/SaveERLien${lien}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },

    // POST method for /Claim/ConfirmEmployerDetails
    confirmEmployerDetails: function(ClaimIdRequest, token) {
        let res = http.get(`${baseUrl}/Claim/ConfirmEmployerDetails${ClaimIdRequest}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },

};

export default claimsHelper;
