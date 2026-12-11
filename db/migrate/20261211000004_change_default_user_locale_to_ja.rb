class ChangeDefaultUserLocaleToJa < ActiveRecord::Migration[8.1]
  def up
    change_column_default :users, :locale, from: "en", to: "ja"
    execute "UPDATE users SET locale = 'ja' WHERE locale = 'en'"
  end

  def down
    change_column_default :users, :locale, from: "ja", to: "en"
  end
end
