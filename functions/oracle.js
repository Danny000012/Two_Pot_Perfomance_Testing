import http from 'k6/http';
import { check } from 'k6';

const apiKey = __ENV.CorporateTwoPotKey;
const baseUrl = 'https://wscorporatemyclaim.intranet.qai:3571/Oracle/';

const oracleHelper = {
    listClaims: function(casememberKey, token) {
        // Make the HTTP request
        let res = http.get(`${baseUrl}api/Member/ListClaims?caseMemberKey=${casememberKey}`, {
            headers: {
                'x-api-key': apiKey,  // Ensure this is correct and matches your environment
                'Authorization': `Bearer ${token}` // Make sure token is correctly provided
            }
        });
    
        // Perform a check on the response
        check(res, {
            'list claim status is 204': (r) => r.status === 204,
        });
    
        // Return the response object
        return res;
    },

    getMemberProduct: function(casememberKey, token) {
        let res = http.get(`${baseUrl}api/Member/MemberProduct?caseMemberKey=${casememberKey}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        check(res, {
            'get member product status is 200': (r) => r.status === 200,
        });
        
        return res;
    },

    getMemberLiens: function(caseMemberKey, token) {
        let res = http.get(`${baseUrl}api/Member/MemberLiens?caseMemberKey=${caseMemberKey}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },

    getTransferFunds: function(transferFunds, token) {
        let res = http.get(`${baseUrl}api/Member/TransferFunds?caseMemberKey=${transferFunds}`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    },

    listSchemes: function(offset, rows, token) {
        let res = http.get(`${baseUrl}/Scheme/ListSchemes`, {
            headers: {
                'x-api-key': apiKey,
                'Authorization': `Bearer ${token}`
            }
        });

        return res;
    }
};

export default oracleHelper;
