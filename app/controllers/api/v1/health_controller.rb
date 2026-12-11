module Api
  module V1
    class HealthController < BaseController
      skip_before_action :verify_authenticity_token

      def show
        db_ok = check_postgres
        redis_ok = check_redis

        status_code = db_ok && redis_ok ? :ok : :service_unavailable
        render json: {
          status: db_ok && redis_ok ? "ok" : "degraded",
          postgres: db_ok ? "connected" : "error",
          redis: redis_ok ? "connected" : "error",
          timestamp: Time.current.iso8601
        }, status: status_code
      end

      private

      def check_postgres
        ActiveRecord::Base.connection.select_value("SELECT 1").to_i == 1
      rescue StandardError
        false
      end

      def check_redis
        redis = Redis.new(Medlink::RedisConfig.options)
        redis.ping == "PONG"
      rescue StandardError
        false
      ensure
        redis&.close
      end
    end
  end
end
