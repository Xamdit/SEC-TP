import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import {
  ProductBundle,
  CreateProductBundleDto,
  UpdateProductBundleDto,
  BundleStockInfo,
  ApiResponse,
  PaginatedResponse,
} from "../models/types";

@Injectable({
  providedIn: "root",
})
export class ProductBundleService {
  private apiUrl = "http://localhost:3000/api/product-bundles";

  constructor(private http: HttpClient) {}

  getAll(
    page = 1,
    limit = 10,
    search?: string,
    category?: string
  ): Observable<PaginatedResponse<ProductBundle>> {
    let params = new HttpParams()
      .set("page", page.toString())
      .set("limit", limit.toString());

    if (search) params = params.set("search", search);
    if (category) params = params.set("category", category);

    return this.http.get<PaginatedResponse<ProductBundle>>(this.apiUrl, {
      params,
    });
  }

  getById(
    id: string,
    includeItems = false
  ): Observable<ApiResponse<ProductBundle>> {
    let params = new HttpParams();
    if (includeItems) params = params.set("includeItems", "true");

    return this.http.get<ApiResponse<ProductBundle>>(`${this.apiUrl}/${id}`, {
      params,
    });
  }

  getBundleStock(id: string): Observable<ApiResponse<BundleStockInfo>> {
    return this.http.get<ApiResponse<BundleStockInfo>>(
      `${this.apiUrl}/${id}/stock`
    );
  }

  create(data: CreateProductBundleDto): Observable<ApiResponse<ProductBundle>> {
    return this.http.post<ApiResponse<ProductBundle>>(this.apiUrl, data);
  }

  update(
    id: string,
    data: UpdateProductBundleDto
  ): Observable<ApiResponse<ProductBundle>> {
    return this.http.put<ApiResponse<ProductBundle>>(
      `${this.apiUrl}/${id}`,
      data
    );
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
