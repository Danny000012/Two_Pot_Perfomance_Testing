const chai = require('chai');
const chaiHttp = require('chai-http');
const expect = chai.expect;

chai.use(chaiHttp);

describe('POST /CompassUpload/CompassUploadOnline/10', function() {
    it('should return status 200 with an empty response body', function(done) {
        chai.request('https://wscorporatesmart.lab.intranet.dev:3575')
            .post('/CompassUpload/CompassUploadOnline/10')
            .set('accept', '*/*') // Set the accept header as indicated in the request
            .send('') // Send an empty body as per your curl example
            .end(function(err, res) {
                // Check for 200 OK status code
                expect(res).to.have.status(200);
                
                // Ensure the response body is empty (no content)
                expect(res.text).to.equal(''); // Assert empty response body
                
                // Check that the 'content-length' header is 0
                expect(res).to.have.header('content-length', '0');
                
                // Check the 'server' header
                expect(res).to.have.header('server', 'Kestrel');
                
                // Check the 'x-powered-by' header
                expect(res).to.have.header('x-powered-by', 'ASP.NET');
                
                done(); // End the test
            });
    });
});

describe('POST /CompassUpload/GetCaseMemberKey/10/10/10', function() {
    it('should return status 200 with an empty response body', function(done) {
        chai.request('https://wscorporatesmart.lab.intranet.dev:3575')
            .post('/CompassUpload/GetCaseMemberKey/10/10/10')
            .set('accept', '*/*') // Set the 'accept' header as in the curl example
            .send('') // Sending an empty body, as specified by -d ''
            .end(function(err, res) {
                // Check for 200 OK status code
                expect(res).to.have.status(200);
                
                // Ensure the response body is empty (no content)
                expect(res.text).to.equal(''); // Assert empty response body
                
                // Check the 'content-length' header
                expect(res).to.have.header('content-length', '0');
                
                // Check the 'server' header
                expect(res).to.have.header('server', 'Kestrel');
                
                // Check the 'x-powered-by' header
                expect(res).to.have.header('x-powered-by', 'ASP.NET');
                
                done(); // Finish the test
            });
    });
});