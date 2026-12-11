module Api
  module V1
    module Employer
      class FacilitiesController < Api::V1::BaseController
        before_action :require_employer!

        def show
          render json: { facility: FacilitySerializer.serialize(current_facility) }
        end

        def update
          facility = current_facility
          facility.update!(facility_params)

          render json: { facility: FacilitySerializer.serialize(facility.reload) }
        end

        private

        def facility_params
          params.permit(
            :name,
            :facility_type,
            :prefecture,
            :city,
            :address_line,
            :nearest_station,
            :bed_count,
            :staff_count,
            :website_url,
            :description
          )
        end
      end
    end
  end
end
