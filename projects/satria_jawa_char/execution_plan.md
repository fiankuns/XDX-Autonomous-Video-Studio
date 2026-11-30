# Rencana Eksekusi (setelah APPROVED)

1. MCP_PREFLIGHT: get_mobile_device_profile + get_scene_info; pastikan scene kosong.
2. Modeling prosedural bertahap via execute_blender_code (setiap blok < 3.5 s anggaran ANR):
   a. badan dasar (torso, pinggul, kaki, lengan, tangan, kaki/telapak) dari mesh primitif + subdivision;
   b. kepala & wajah (mata, alis, hidung, telinga, rambut cambang);
   c. pakaian: celana, jarik + wiru, stagen, sabuk + timang;
   d. aksesoris: blangkon, kerah kace, kalung, kelat bahu, gelang, sandal, keris.
3. Material: Principled BSDF; motif parang & batik blangkon dari node prosedural (Wave/Voronoi), tanpa unduhan.
4. Pemeriksaan visual: look(mode='angles', shading='material') setelah tiap tahap, dibandingkan dengan gambar referensi.
5. Kamera 50 mm, latar gelap, 3 lampu (key/fill/rim), EEVEE.
6. Turntable 180 frame: parent semua ke Empty root, rotasi Z 0→360° linear.
7. Simpan .blend ke bpy.app.tempdir (bukan /tmp). Render final dibatasi mobile_guard (≤640 px).
