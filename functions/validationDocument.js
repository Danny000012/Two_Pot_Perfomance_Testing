import http from 'k6/http';
import { check } from 'k6';

const baseUrl = 'https://wscorporatemyclaim.intranet.qai:3571/Validation_Document/api/Document';
const apiKey = __ENV.CorporateTwoPotKey;

const validationDocumentHelper = {
    // Takes the full object, i.e validation_bank_details.json
    getRequiredDocuments: function(payload, token) {
        const res = http.post(`${baseUrl}/GetRequiredDocuments/SUB`,
            JSON.stringify(payload),
            {
                headers: {
                    'x-api-key': apiKey,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        return res;
    }
};

export default validationDocumentHelper;
