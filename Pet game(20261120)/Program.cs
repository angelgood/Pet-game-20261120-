var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// 只要有人連到舊的 game.html，自動導向 gamee.html
app.MapGet("/game.html", () => Results.Redirect("/gamee.html"));

app.UseDefaultFiles(); // 告訴網站預設首頁是 index.html
app.UseStaticFiles();  // 允許顯示 wwwroot 裡的網頁

app.Run();