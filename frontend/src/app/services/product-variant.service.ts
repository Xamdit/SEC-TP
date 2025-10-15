import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import {
  ProductVariant,
  CreateProductVariantDto,
  UpdateProductVariantDto,
  ApiResponse,
  PaginatedResponse,
} from "../models/types";

@Injectable({
  providedIn: "root",
})
export class ProductVariantService {
  private apiUrl = "http://localhost:3000/api/product-variants";

  constructor(private http: HttpClient) {}

  getAll(
    page = 1,
    limit = 10,
    search?: string,
    masterId?: string
  ): Observable<PaginatedResponse<ProductVariant>> {
    let params = new HttpParams()
      .set("page", page.toString())
      .set("limit", limit.toString());

    if (search) params = params.set("search", search);
    if (masterId) params = params.set("masterId", masterId);

    return this.http.get<PaginatedResponse<ProductVariant>>(this.apiUrl, {
      params,
    });
  }

  getById(
    id: string,
    includeOptions = false
  ): Observable<ApiResponse<ProductVariant>> {
    let params = new HttpParams();
    if (includeOptions) params = params.set("includeOptions", "true");

    return this.http.get<ApiResponse<ProductVariant>>(`${this.apiUrl}/${id}`, {
      params,
    });
  }

  getByProductId(productId: string): Observable<ApiResponse<ProductVariant[]>> {
    return this.http.get<ApiResponse<ProductVariant[]>>(
      `${this.apiUrl}/product/${productId}`
    );
  }

  create(
    data: CreateProductVariantDto
  ): Observable<ApiResponse<ProductVariant>> {
    return this.http.post<ApiResponse<ProductVariant>>(this.apiUrl, data);
  }

  update(
    id: string,
    data: UpdateProductVariantDto
  ): Observable<ApiResponse<ProductVariant>> {
    return this.http.put<ApiResponse<ProductVariant>>(
      `${this.apiUrl}/${id}`,
      data
    );
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
