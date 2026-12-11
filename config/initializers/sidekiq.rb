require_relative "redis"

Sidekiq.configure_server do |config|
  config.redis = Medlink::RedisConfig.options
end

Sidekiq.configure_client do |config|
  config.redis = Medlink::RedisConfig.options
end
