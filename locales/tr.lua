local Translations = {
    notify = {
        ["hud_settings_loaded"] = "HUD Ayarları Yüklendi!",
        ["hud_restart"] = "HUD Yeniden Başlatılıyor!",
        ["hud_start"] = "HUD Başlatıldı!",
        ["hud_command_info"] = "Bu komut HUD ayarlarınızı sıfırlar!",
        ["load_square_map"] = "Kare Harita Yükleniyor...",
        ["loaded_square_map"] = "Kare Harita Yüklendi!",
        ["load_circle_map"] = "Yuvarlak Harita Yükleniyor...",
        ["loaded_circle_map"] = "Yuvarlak Harita Yüklendi!",
        ["cinematic_on"] = "Sinematik Mod Açık!",
        ["cinematic_off"] = "Sinematik Mod Kapalı!",
        ["engine_on"] = "Motor Çalıştırıldı!",
        ["engine_off"] = "Motor Kapatıldı!",
        ["low_fuel"] = "Yakıt Seviyesi Düşük!",
        ["access_denied"] = "Yetkiniz Yok!",
        ["stress_gain"] = "Stres Seviyesi Arttı!",
        ["stress_removed"] = "Stres Azaldı!"
    }
}

Lang = Lang or Locale:new({
    phrases = Translations,
    warnOnMissing = true
})
