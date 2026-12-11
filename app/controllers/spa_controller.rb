class SpaController < ActionController::Base
  def index
    spa_index = Rails.root.join("public", "app", "index.html")

    if spa_index.exist?
      render file: spa_index, layout: false, content_type: "text/html"
    elsif Rails.env.development?
      redirect_to ENV.fetch("FRONTEND_ORIGIN", "http://localhost:5173"), allow_other_host: true
    else
      render plain: "MedLink frontend bundle not found. Run `npm run build`.", status: :service_unavailable
    end
  end
end
