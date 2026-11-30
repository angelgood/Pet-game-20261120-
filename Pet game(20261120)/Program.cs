var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// 1. 只要連到舊的 game.html，一律強制轉向 gamee.html
app.MapGet("/game.html", () => Results.Redirect("/gamee.html", permanent: false));

app.UseDefaultFiles();

// 2. 禁止瀏覽器快取靜態網頁，確保 profile.html 的跳轉網址立刻生效
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = ctx =>
    {
        ctx.Context.Response.Headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
        ctx.Context.Response.Headers["Pragma"] = "no-cache";
        ctx.Context.Response.Headers["Expires"] = "0";
    }
});

app.Run();