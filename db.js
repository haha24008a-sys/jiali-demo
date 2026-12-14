// Supabase project for orders. The anon key is meant to be public: row-level security (supabase.sql) limits it to adding pending orders.
window.JL_DB = {
  url: 'https://rjgctfvjcjvppdqtvaix.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJqZ2N0ZnZqY2p2cHBkcXR2YWl4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NTAzMjgsImV4cCI6MjExMjIyNjMyOH0.hbGb2mxNQLRR7zqx9AwCHRTq0lq2FEPELwcdu_fLKd8',
  // Web Push public key for staff order alerts (the private half is a Supabase function secret)
  vapid: 'BIzYaM9yDo1FCdUsoR1aGVRcYroBwMeFSZWl4U55tt6vWSBbtfTD89yvKu9fYGfLmQqZEoScBey1DGB0rqByCCE',
};
