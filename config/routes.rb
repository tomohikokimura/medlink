Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      get "health", to: "health#show"
      get "meta", to: "meta#show"

      resource :session, only: %i[show create update destroy]
      resources :registrations, only: %i[create]
      resources :jobs, only: %i[index show]

      resources :conversations, only: %i[index show] do
        post :messages, on: :member, to: "conversations#create_message"
      end

      namespace :seeker do
        resource :profile, only: %i[show update]
        resources :saved_jobs, only: %i[index create destroy]
        resources :applications, only: %i[index create update]
        resources :scouts, only: %i[index] do
          post :accept, on: :member
          post :decline, on: :member
        end
      end

      namespace :employer do
        get "dashboard", to: "dashboard#show"
        resource :facility, only: %i[show update]
        resources :jobs, only: %i[index create update destroy]
        resources :applications, only: %i[index update]
        resources :candidates, only: %i[index]
        resources :scouts, only: %i[index create]
      end
    end
  end

  root "spa#index"
  get "*path", to: "spa#index", constraints: ->(req) {
    !req.xhr? && req.format.html? && !req.path.start_with?("/api/", "/up", "/rails/")
  }
end
