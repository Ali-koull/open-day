process.env.NODE_ENV = "test";
process.env.JWT_ACCESS_SECRET = "test-access-secret-not-for-production";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-not-for-production";
process.env.REFRONTEND_REVALIDATE_URL = "";
process.env.FRONTEND_REVALIDATE_URL = "";
process.env.REVALIDATE_SECRET = "";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/portail_jpo_test_placeholder";
process.env.CLIENT_URL = "http://localhost:3000";
process.env.PORT = "4100";

jest.setTimeout(120000);
