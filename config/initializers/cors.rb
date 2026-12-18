Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allowed_origins = []
  if Rails.env.development? || Rails.env.test?
    allowed_origins << ENV.fetch("FRONTEND_ORIGIN", "http://localhost:5173")
    allowed_origins << "http://127.0.0.1:5173"
  elsif ENV["FRONTEND_ORIGIN"].present?
    allowed_origins << ENV["FRONTEND_ORIGIN"]
  end

  if allowed_origins.any?
    allow do
      origins(*allowed_origins)

      resource "/api/*",
               headers: :any,
               methods: %i[get post put patch delete options head],
               credentials: true
    end
  end
end
