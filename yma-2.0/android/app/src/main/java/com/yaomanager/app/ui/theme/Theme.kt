package com.yaomanager.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val BrandGreen = Color(0xFF24735C)

private val LightColors = lightColorScheme(
    primary = BrandGreen,
    onPrimary = Color.White,
    surface = Color(0xFFFCFCFC),
    background = Color(0xFFF6F7F6)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF5DC4A4),
    onPrimary = Color(0xFF0A241C),
    surface = Color(0xFF171A19),
    background = Color(0xFF0F1211)
)

@Composable
fun YaoManagerTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content
    )
}
