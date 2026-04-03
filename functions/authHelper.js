import http from 'k6/http';
import { check } from 'k6';

const baseUrl = 'https://wscorporatemyclaim.intranet.qai:3571/iClaims/api';
const apiKey = __ENV.CorporateTwoPotKey;

export function getToken(digitalId) {
    let authResponse = http.get(`${baseUrl}/User/GetUser/${digitalId}`, {
        headers: {
            'x-api-key': apiKey,
        }
    });

    check(authResponse, {
        'auth status is 200': (r) => r.status === 200,
        'token is defined': (r) => r.json('token') !== undefined
    });

    if (authResponse.status !== 200) {
        console.error('Failed to get token. Response status:', authResponse.status);
        return null;
    }

    let token;
    try {
        token = authResponse.json('token');
    } catch (e) {
        console.error('Failed to parse token from response:', e);
        return null;
    }

    if (!token) {
        console.error('Token is undefined or null.');
        return null;
    }

    return token;
}
