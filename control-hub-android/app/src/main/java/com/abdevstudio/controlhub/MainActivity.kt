package com.abdevstudio.controlhub

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Analytics
import androidx.compose.material.icons.filled.Apps
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.CreditCard
import androidx.compose.material.icons.filled.Group
import androidx.compose.material.icons.filled.Inbox
import androidx.compose.material.icons.filled.Security
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Terminal
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val HubBackground = Color(0xFF09090C)
private val HubSurface = Color(0xFF17171D)
private val HubRed = Color(0xFFFF334F)
private val HubMuted = Color(0xFF9A9AA5)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { HubTheme { HubHome() } }
    }
}

@Composable
private fun HubTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = darkColorScheme(
            primary = HubRed,
            background = HubBackground,
            surface = HubSurface,
            onBackground = Color.White,
            onSurface = Color.White
        ),
        content = content
    )
}

private data class HubModule(
    val title: String,
    val subtitle: String,
    val icon: androidx.compose.ui.graphics.vector.ImageVector
)

@Composable
private fun HubHome() {
    val modules = listOf(
        HubModule("Users & Roles", "Accounts and access", Icons.Default.Group),
        HubModule("Payments", "QR review and reconciliation", Icons.Default.CreditCard),
        HubModule("Products & APKs", "Catalog and releases", Icons.Default.Apps),
        HubModule("Website Control", "Content and settings", Icons.Default.Campaign),
        HubModule("Support Inbox", "Messages and reviews", Icons.Default.Inbox),
        HubModule("Analytics", "Business overview", Icons.Default.Analytics),
        HubModule("Developer Tools", "GitHub and deployments", Icons.Default.Terminal),
        HubModule("Security", "Audit and access controls", Icons.Default.Security),
        HubModule("Settings", "Company preferences", Icons.Default.Settings)
    )

    Surface(modifier = Modifier.fillMaxSize(), color = HubBackground) {
        Column(modifier = Modifier.fillMaxSize().padding(horizontal = 20.dp)) {
            Spacer(Modifier.height(26.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .background(HubRed, RoundedCornerShape(14.dp))
                        .padding(horizontal = 13.dp, vertical = 10.dp)
                ) {
                    Text("AB", color = Color.White, fontWeight = FontWeight.Black, fontSize = 20.sp)
                }
                Column(Modifier.padding(start = 12.dp)) {
                    Text("AB DEV", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    Text("CONTROL HUB", color = HubRed, fontWeight = FontWeight.Bold, fontSize = 12.sp, letterSpacing = 2.sp)
                }
            }
            Spacer(Modifier.height(28.dp))
            Text("Control center", color = Color.White, fontSize = 27.sp, fontWeight = FontWeight.Bold)
            Text("Your company operations, in one place.", color = HubMuted, fontSize = 14.sp)
            Spacer(Modifier.height(20.dp))
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF261219)),
                shape = RoundedCornerShape(20.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(Modifier.padding(18.dp)) {
                    Text("SYSTEM OVERVIEW", color = HubRed, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.5.sp)
                    Spacer(Modifier.height(8.dp))
                    Text("Admin session not connected", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
                    Text("Secure sign-in and live data integration are the next milestone.", color = HubMuted, fontSize = 13.sp)
                }
            }
            Spacer(Modifier.height(22.dp))
            Text("MANAGEMENT MODULES", color = HubMuted, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.4.sp)
            Spacer(Modifier.height(12.dp))
            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                contentPadding = PaddingValues(bottom = 24.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(modules) { module ->
                    ModuleCard(module)
                }
            }
        }
    }
}

@Composable
private fun ModuleCard(module: HubModule) {
    Card(
        colors = CardDefaults.cardColors(containerColor = HubSurface),
        shape = RoundedCornerShape(18.dp),
        modifier = Modifier.height(122.dp).fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(14.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Icon(module.icon, contentDescription = null, tint = HubRed)
            Column {
                Text(module.title, color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                Text(module.subtitle, color = HubMuted, fontSize = 10.sp, lineHeight = 13.sp)
            }
        }
    }
}
