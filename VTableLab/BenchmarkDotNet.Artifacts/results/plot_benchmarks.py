# plot_benchmarks.py
import pandas as pd
import matplotlib.pyplot as plt
import os
import glob

# adjust this path to your BenchmarkDotNet.Artifacts results folder
artifact_folder = ""

# find the first csv result
csvs = glob.glob(os.path.join(artifact_folder, "*.csv"))
if not csvs:
    raise SystemExit("No CSV found in " + artifact_folder)

# load CSV (BenchmarkDotNet CSV columns differ; adapt if needed)
df = pd.read_csv(csvs[0])

# Try to find a 'Mean' column (it might be 'Mean', 'Mean(ns)', or 'Mean (ns)')
mean_col = None
for candidate in ["Mean", "Mean(ns)", "Mean (ns)", "Mean_ns"]:
    if candidate in df.columns:
        mean_col = candidate
        break

if mean_col is None:
    # try columns with 'Mean' in name
    for c in df.columns:
        if "Mean" in c:
            mean_col = c
            break

if mean_col is None:
    raise SystemExit("Couldn't find a Mean column. Available columns: " + ", ".join(df.columns))

# expected benchmark name column
name_col = None
for candidate in ["Method", "Benchmark", "FullName", "Type"]:
    if candidate in df.columns:
        name_col = candidate
        break

if name_col is None:
    raise SystemExit("Couldn't find a benchmark name column. Available columns: " + ", ".join(df.columns))

plot_df = df[[name_col, mean_col]].copy()
plot_df.columns = ["Benchmark", "Mean_ns"]

# Convert times to numeric (strip non-digits)
plot_df["Mean_ns"] = plot_df["Mean_ns"].astype(str).str.replace(r"[^\d\.]", "", regex=True).astype(float)

# Save a clean CSV
out_dir = "benchmark_plot_output"
os.makedirs(out_dir, exist_ok=True)
csv_out = os.path.join(out_dir, "benchmarks_clean.csv")
plot_df.to_csv(csv_out, index=False)

# Plot
plt.figure(figsize=(10,5))
plt.bar(plot_df["Benchmark"], plot_df["Mean_ns"])
plt.ylabel('Mean time (ns)')
plt.title('Benchmark results')
plt.xticks(rotation=30, ha='right')
plt.tight_layout()
png_out = os.path.join(out_dir, "benchmarks.png")
plt.savefig(png_out)
plt.show()

print("Saved:", csv_out, png_out)
