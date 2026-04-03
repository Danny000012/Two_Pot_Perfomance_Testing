import http from 'k6/http';
import { check } from 'k6';

const baseUrl = 'https://wscorporatemyclaim.intranet.qai:3571/Validation_PaymentDetails/api/PaymentSplit';
const apiKey = __ENV.CorporateTwoPotKey;

const validationPaymentDetailsHelper = {
    getPotBreakdown: function(payload, token) {
        const res = http.post(`${baseUrl}/GetPotBreakdown`,
            JSON.stringify(payload),
            {
                headers: {
                  'x-api-key': apiKey,
                  'Authorization': `Bearer ${token}`,
                  'Content-Type':'application/json'

                }
            }
        );
        return res;
    },

    paymentSplitRequest: function(payload, token) {
        const res = http.post(`${baseUrl}/PaymentSplitRequest`,
            JSON.stringify(payload),
            {
                headers: {
                  'x-api-key': apiKey,
                  'Authorization': `Bearer ${token}`,
                  'Content-Type':'application/json'
                }
            }
        );

        check(res, {
            'Payment Split Request status is 200': (r) => r.status === 200,
            'Payment Split Request has data': (r) => r.json('data') !== undefined
        });
        return res;
    }
};

export default validationPaymentDetailsHelper;
