require "openssl"

module Medlink
  module RedisConfig
    module_function

    def url
      ENV.fetch("REDIS_URL", "redis://localhost:6379/0")
    end

    def options
      opts = { url: url }
      if url.start_with?("rediss://")
        # Heroku Redis uses self-signed TLS certificates on standard plans.
        opts[:ssl_params] = { verify_mode: OpenSSL::SSL::VERIFY_NONE }
      end
      opts
    end

    def cache_store_options
      options.merge(
        namespace: "medlink:#{Rails.env}:cache",
        expires_in: 15.minutes,
        pool: { size: ENV.fetch("RAILS_MAX_THREADS", 5).to_i, timeout: 5 },
        error_handler: ->(method:, returning:, exception:) {
          Rails.logger.warn("[RedisCache] #{method} failed: #{exception.class} - #{exception.message}")
        }
      )
    end
  end
end
